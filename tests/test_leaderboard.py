"""Tests for the leaderboard routes (SCRUM-48).

The real Supabase is never used: each test swaps app.supabase for a fake
that returns made-up Waste_log and User rows.
"""
from datetime import date, timedelta
from unittest.mock import MagicMock

import app as app_module

TODAY = date.today()


def days_ago(n):
    return (TODAY - timedelta(days=n)).isoformat()


def log(user_id, reason, wasted_on):
    """One fake Waste_log row."""
    return {"User_ID": user_id, "Reason": reason, "Wasted_on": wasted_on}


USERS = [
    {"User_id": 1, "name": "Amy"},
    {"User_id": 2, "name": "Ben"},
    {"User_id": 3, "name": "Cat"},
]


def fake_supabase(logs, users=USERS, error=None):
    """Fake client: table("Waste_log") gives logs, table("User") gives users."""
    client = MagicMock()

    def table(name):
        t = MagicMock()
        if error:
            t.select.return_value.execute.side_effect = error
        else:
            data = logs if name == "Waste_log" else users
            t.select.return_value.execute.return_value = MagicMock(data=data)
        return t

    client.table.side_effect = table
    return client


def get(monkeypatch, url, logs, **kwargs):
    """Call a route with fake data and return (status, json)."""
    monkeypatch.setattr(app_module, "supabase", fake_supabase(logs, **kwargs))
    response = app_module.app.test_client().get(url)
    return response.status_code, response.get_json()


# ---------- scoring ----------

def test_eaten_is_plus_one_and_binned_is_minus_one(monkeypatch):
    logs = [log(1, "eaten", days_ago(1)), log(1, "eaten", days_ago(1)), log(1, "binned", days_ago(1))]
    status, data = get(monkeypatch, "/initialLeaderboard", logs)
    assert status == 200
    assert data == [{"id": 1, "name": "Amy", "score": 1}]


def test_reason_ignores_capitals_and_spaces(monkeypatch):
    logs = [log(1, " Eaten ", days_ago(1)), log(2, "BINNED", days_ago(1))]
    _, data = get(monkeypatch, "/initialLeaderboard", logs)
    assert [p["score"] for p in data] == [1, -1]


def test_unknown_reason_scores_zero(monkeypatch):
    _, data = get(monkeypatch, "/initialLeaderboard", [log(1, "frozen", days_ago(1))])
    assert data == [{"id": 1, "name": "Amy", "score": 0}]


# ---------- empty list ----------

def test_no_logs_gives_empty_list(monkeypatch):
    for url in ["/initialLeaderboard", "/weeklyLeaderboard", "/monthlyLeaderboard"]:
        assert get(monkeypatch, url, []) == (200, [])


# ---------- sorting and ties ----------

def test_sorted_highest_first_with_rank_ids(monkeypatch):
    logs = [
        log(1, "binned", days_ago(1)),
        log(2, "eaten", days_ago(1)), log(2, "eaten", days_ago(1)),
        log(3, "eaten", days_ago(1)),
    ]
    _, data = get(monkeypatch, "/initialLeaderboard", logs)
    assert data == [
        {"id": 1, "name": "Ben", "score": 2},
        {"id": 2, "name": "Cat", "score": 1},
        {"id": 3, "name": "Amy", "score": -1},
    ]


def test_ties_are_in_name_order(monkeypatch):
    logs = [log(3, "eaten", days_ago(1)), log(1, "eaten", days_ago(1)), log(2, "eaten", days_ago(1))]
    _, data = get(monkeypatch, "/initialLeaderboard", logs)
    assert [p["name"] for p in data] == ["Amy", "Ben", "Cat"]
    assert [p["id"] for p in data] == [1, 2, 3]


def test_user_missing_from_user_table_shows_unknown(monkeypatch):
    _, data = get(monkeypatch, "/initialLeaderboard", [log(99, "eaten", days_ago(1))])
    assert data == [{"id": 1, "name": "Unknown", "score": 1}]


# ---------- all time / weekly / monthly ----------

TIMED_LOGS = [
    log(1, "eaten", days_ago(0)),    # today
    log(1, "eaten", days_ago(7)),    # exactly 7 days ago: still in the week
    log(2, "eaten", days_ago(8)),    # last month, not last week
    log(2, "eaten", days_ago(30)),   # exactly 30 days ago: still in the month
    log(3, "binned", days_ago(31)),  # older than a month
    log(3, "binned", None),          # no date: only counts for all time
]


def test_all_time_counts_everything(monkeypatch):
    _, data = get(monkeypatch, "/initialLeaderboard", TIMED_LOGS)
    assert [(p["name"], p["score"]) for p in data] == [("Amy", 2), ("Ben", 2), ("Cat", -2)]


def test_monthly_only_counts_last_30_days(monkeypatch):
    _, data = get(monkeypatch, "/monthlyLeaderboard", TIMED_LOGS)
    assert [(p["name"], p["score"]) for p in data] == [("Amy", 2), ("Ben", 2)]


def test_weekly_only_counts_last_7_days(monkeypatch):
    _, data = get(monkeypatch, "/weeklyLeaderboard", TIMED_LOGS)
    assert [(p["name"], p["score"]) for p in data] == [("Amy", 2)]


def test_wasted_on_with_a_time_still_works(monkeypatch):
    logs = [log(1, "eaten", days_ago(1) + "T10:30:00")]
    _, data = get(monkeypatch, "/weeklyLeaderboard", logs)
    assert data == [{"id": 1, "name": "Amy", "score": 1}]


# ---------- read only and errors ----------

def test_only_reads_from_the_database(monkeypatch):
    fake = fake_supabase([log(1, "eaten", days_ago(1))])
    tables = []
    original = fake.table.side_effect

    def spy(name):
        t = original(name)
        tables.append(t)
        return t

    fake.table.side_effect = spy
    monkeypatch.setattr(app_module, "supabase", fake)
    app_module.app.test_client().get("/initialLeaderboard")
    assert [c.args[0] for c in fake.table.call_args_list] == ["Waste_log", "User"]
    for t in tables:
        t.insert.assert_not_called()
        t.update.assert_not_called()
        t.delete.assert_not_called()


def test_database_error_returns_500_and_empty_list(monkeypatch):
    for url in ["/initialLeaderboard", "/weeklyLeaderboard", "/monthlyLeaderboard"]:
        assert get(monkeypatch, url, [], error=Exception("database is down")) == (500, [])
