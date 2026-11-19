"""Tests for the leaderboard backend (SCRUM-48).

These tests never touch the real Supabase database. The route tests swap the
real client for a MagicMock that returns fake rows.
"""
from unittest.mock import MagicMock

import pytest

import app as app_module
from leaderboard import build_leaderboard, score_for_action


# ---------- helpers ----------

def row(user_id, name, action):
    """One fake row from the food_actions table."""
    return {"user_id": user_id, "user_name": name, "action": action}


def fake_supabase(rows=None, error=None):
    """A mocked Supabase client: client.table(...).select(...).execute()."""
    client = MagicMock()
    query = client.table.return_value.select.return_value
    if error is not None:
        query.execute.side_effect = error
    else:
        query.execute.return_value = MagicMock(data=rows)
    return client


@pytest.fixture
def client(monkeypatch):
    """Flask test client whose Supabase connection can be replaced per test."""
    app_module.app.config["TESTING"] = True

    def make(supabase_mock):
        monkeypatch.setattr(app_module, "supabase", supabase_mock)
        return app_module.app.test_client()

    return make


# ---------- scoring rule ----------

def test_eaten_scores_plus_one():
    assert score_for_action("eaten") == 1


def test_binned_scores_minus_one():
    assert score_for_action("binned") == -1


def test_unknown_action_scores_zero():
    assert score_for_action("frozen") == 0
    assert score_for_action(None) == 0


def test_action_is_case_and_space_insensitive():
    assert score_for_action(" Eaten ") == 1
    assert score_for_action("BINNED") == -1


# ---------- building the leaderboard ----------

def test_empty_list_gives_empty_leaderboard():
    assert build_leaderboard([]) == []


def test_none_gives_empty_leaderboard():
    assert build_leaderboard(None) == []


def test_scores_add_up_per_person():
    rows = [
        row("u1", "Amy", "eaten"),
        row("u1", "Amy", "eaten"),
        row("u1", "Amy", "binned"),
    ]
    assert build_leaderboard(rows) == [{"id": 1, "name": "Amy", "score": 1}]


def test_sorted_highest_score_first():
    rows = [
        row("u1", "Amy", "binned"),
        row("u2", "Ben", "eaten"),
        row("u2", "Ben", "eaten"),
        row("u3", "Cat", "eaten"),
    ]
    result = build_leaderboard(rows)
    assert [p["name"] for p in result] == ["Ben", "Cat", "Amy"]
    assert [p["score"] for p in result] == [2, 1, -1]


def test_ties_are_ordered_by_name_and_ids_stay_in_order():
    rows = [
        row("u1", "Zoe", "eaten"),
        row("u2", "Adam", "eaten"),
        row("u3", "Mia", "eaten"),
    ]
    result = build_leaderboard(rows)
    assert [p["name"] for p in result] == ["Adam", "Mia", "Zoe"]
    assert [p["id"] for p in result] == [1, 2, 3]


def test_people_with_the_same_name_are_kept_apart():
    rows = [row("u1", "Sam", "eaten"), row("u2", "Sam", "binned")]
    result = build_leaderboard(rows)
    assert [p["score"] for p in result] == [1, -1]


def test_missing_name_shows_unknown():
    rows = [row("u1", None, "eaten")]
    assert build_leaderboard(rows)[0]["name"] == "Unknown"


def test_each_entry_has_exactly_id_name_score():
    result = build_leaderboard([row("u1", "Amy", "eaten")])
    assert set(result[0].keys()) == {"id", "name", "score"}


# ---------- the Flask route (mocked database) ----------

def test_route_returns_sorted_json(client):
    rows = [
        row("u1", "Amy", "binned"),
        row("u2", "Ben", "eaten"),
    ]
    response = client(fake_supabase(rows)).get("/initialLeaderboard")
    assert response.status_code == 200
    assert response.get_json() == [
        {"id": 1, "name": "Ben", "score": 1},
        {"id": 2, "name": "Amy", "score": -1},
    ]


def test_route_with_empty_table_returns_empty_list(client):
    response = client(fake_supabase([])).get("/initialLeaderboard")
    assert response.status_code == 200
    assert response.get_json() == []


def test_route_only_reads_from_the_database(client):
    mock = fake_supabase([])
    client(mock).get("/initialLeaderboard")
    mock.table.assert_called_once_with("food_actions")
    mock.table.return_value.select.assert_called_once()
    mock.table.return_value.insert.assert_not_called()
    mock.table.return_value.update.assert_not_called()
    mock.table.return_value.delete.assert_not_called()


def test_route_database_error_returns_500_and_empty_list(client):
    mock = fake_supabase(error=Exception("database is down"))
    response = client(mock).get("/initialLeaderboard")
    assert response.status_code == 500
    assert response.get_json() == []
