from types import SimpleNamespace
from unittest.mock import MagicMock

import pytest

import app as app_module


LEADERBOARD = [
    {"id": 1, "name": "Amy", "score": 2},
    {"id": 2, "name": "Ben", "score": -1},
]


@pytest.mark.parametrize(
    ("url", "days"),
    [
        ("/initialLeaderboard", None),
        ("/weeklyLeaderboard", 7),
        ("/monthlyLeaderboard", 30),
    ],
)
def test_leaderboard_routes_use_authenticated_aggregate_rpc(monkeypatch, url, days):
    client = MagicMock()
    client.rpc.return_value.execute.return_value = SimpleNamespace(data=LEADERBOARD)
    monkeypatch.setattr(app_module, "get_authenticated_user_id", lambda: 5)
    monkeypatch.setattr(app_module, "get_inventory_client", lambda: client)

    response = app_module.app.test_client().get(
        url,
        headers={"Authorization": "Bearer test-token"},
    )

    assert response.status_code == 200
    assert response.get_json() == LEADERBOARD
    client.rpc.assert_called_once_with(
        "get_leaderboard",
        {} if days is None else {"p_days": days},
        get=True,
    )
    client.table.assert_not_called()


def test_leaderboard_requires_authentication(monkeypatch):
    authenticate = MagicMock()
    monkeypatch.setattr(app_module, "get_authenticated_user_id", authenticate)

    response = app_module.app.test_client().get("/initialLeaderboard")

    assert response.status_code == 401
    assert response.get_json() == {"error": "Authentication required"}
    authenticate.assert_not_called()


def test_empty_rpc_result_returns_empty_list(monkeypatch):
    client = MagicMock()
    client.rpc.return_value.execute.return_value = SimpleNamespace(data=None)
    monkeypatch.setattr(app_module, "get_authenticated_user_id", lambda: 5)
    monkeypatch.setattr(app_module, "get_inventory_client", lambda: client)

    response = app_module.app.test_client().get(
        "/initialLeaderboard",
        headers={"Authorization": "Bearer test-token"},
    )

    assert response.status_code == 200
    assert response.get_json() == []


def test_invalid_token_returns_401(monkeypatch):
    def reject_token():
        raise ValueError("Invalid access token")

    monkeypatch.setattr(app_module, "get_authenticated_user_id", reject_token)

    response = app_module.app.test_client().get(
        "/initialLeaderboard",
        headers={"Authorization": "Bearer invalid-token"},
    )

    assert response.status_code == 401
    assert response.get_json() == {"error": "Invalid access token"}


def test_rpc_failure_returns_actionable_error(monkeypatch):
    client = MagicMock()
    client.rpc.return_value.execute.side_effect = Exception("RPC not found")
    monkeypatch.setattr(app_module, "get_authenticated_user_id", lambda: 5)
    monkeypatch.setattr(app_module, "get_inventory_client", lambda: client)

    response = app_module.app.test_client().get(
        "/initialLeaderboard",
        headers={"Authorization": "Bearer test-token"},
    )

    assert response.status_code == 500
    assert response.get_json() == {
        "error": "Could not load leaderboard. Confirm the leaderboard database function is installed."
    }


def test_missing_user_profile_returns_404(monkeypatch):
    def missing_profile():
        raise LookupError("User profile not found")

    monkeypatch.setattr(app_module, "get_authenticated_user_id", missing_profile)

    response = app_module.app.test_client().get(
        "/initialLeaderboard",
        headers={"Authorization": "Bearer test-token"},
    )

    assert response.status_code == 404
    assert response.get_json() == {"error": "User profile not found"}
