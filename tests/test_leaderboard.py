"""Tests for the leaderboard routes (SCRUM-48).

The real Supabase is never used: each test swaps app.supabase for a fake whose
rpc("leaderboard_scores") returns made-up {user_id, name, score} rows.
The scoring itself (+1 eaten, -1 binned, date filter) happens inside the SQL
function, so it is checked in Supabase, not here.
"""
from unittest.mock import MagicMock

import app as app_module


def row(user_id, name, score):
    """One fake row from leaderboard_scores."""
    return {"user_id": user_id, "name": name, "score": score}


def fake_supabase(rows, error=None):
    """Fake client: rpc(...).execute().data gives rows (or raises error)."""
    client = MagicMock()
    if error:
        client.rpc.return_value.execute.side_effect = error
    else:
        client.rpc.return_value.execute.return_value = MagicMock(data=rows)
    return client


def get(monkeypatch, url, rows, error=None):
    """Call a route with fake data and return (status, json, fake client)."""
    fake = fake_supabase(rows, error)
    monkeypatch.setattr(app_module, "supabase", fake)
    response = app_module.app.test_client().get(url)
    return response.status_code, response.get_json(), fake


# ---------- all users are shown ----------

def test_every_user_from_the_function_is_shown(monkeypatch):
    # the bug: only user 1 showed. Users 1 and 5 both have Waste_log rows.
    rows = [row(1, "Test User", -2), row(5, "Tester 2", 2)]
    status, data, _ = get(monkeypatch, "/initialLeaderboard", rows)
    assert status == 200
    assert data == [
        {"id": 1, "name": "Tester 2", "score": 2},
        {"id": 2, "name": "Test User", "score": -2},
    ]


# ---------- each route asks for the right time window ----------

def test_routes_pass_the_right_days(monkeypatch):
    for url, days in [("/initialLeaderboard", None), ("/weeklyLeaderboard", 7), ("/monthlyLeaderboard", 30)]:
        _, _, fake = get(monkeypatch, url, [])
        fake.rpc.assert_called_once_with("leaderboard_scores", {"days": days})


# ---------- empty list ----------

def test_no_rows_gives_empty_list(monkeypatch):
    for url in ["/initialLeaderboard", "/weeklyLeaderboard", "/monthlyLeaderboard"]:
        status, data, _ = get(monkeypatch, url, [])
        assert (status, data) == (200, [])


# ---------- sorting and ties ----------

def test_sorted_highest_first_with_rank_ids(monkeypatch):
    rows = [row(1, "Amy", -1), row(2, "Ben", 2), row(3, "Cat", 1)]
    _, data, _ = get(monkeypatch, "/weeklyLeaderboard", rows)
    assert data == [
        {"id": 1, "name": "Ben", "score": 2},
        {"id": 2, "name": "Cat", "score": 1},
        {"id": 3, "name": "Amy", "score": -1},
    ]


def test_ties_are_in_name_order(monkeypatch):
    rows = [row(3, "cat", 1), row(1, "Amy", 1), row(2, "Ben", 1)]
    _, data, _ = get(monkeypatch, "/monthlyLeaderboard", rows)
    assert [p["name"] for p in data] == ["Amy", "Ben", "cat"]
    assert [p["id"] for p in data] == [1, 2, 3]


def test_user_missing_from_user_table_shows_unknown(monkeypatch):
    # the SQL uses a left join, so a log with no User row gives name = null
    _, data, _ = get(monkeypatch, "/initialLeaderboard", [row(99, None, 1)])
    assert data == [{"id": 1, "name": "Unknown", "score": 1}]


# ---------- read only and errors ----------

def test_only_calls_the_read_only_function(monkeypatch):
    _, _, fake = get(monkeypatch, "/initialLeaderboard", [row(1, "Amy", 1)])
    fake.rpc.assert_called_once()
    fake.table.assert_not_called()  # no direct table reads, inserts, updates or deletes


def test_database_error_returns_500_and_empty_list(monkeypatch):
    for url in ["/initialLeaderboard", "/weeklyLeaderboard", "/monthlyLeaderboard"]:
        status, data, _ = get(monkeypatch, url, [], error=Exception("database is down"))
        assert (status, data) == (500, [])
