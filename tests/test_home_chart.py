from types import SimpleNamespace
from unittest.mock import MagicMock

import app as app_module


def test_generate_weekly_graph_returns_weekday_totals_for_user(monkeypatch):
    client = MagicMock()
    client.table.return_value.select.return_value.eq.return_value.execute.return_value = (
        SimpleNamespace(data=[
            {"Wasted_on": "2026-12-01", "Quantity": 1.25},
            {"Wasted_on": "2026-12-05", "Quantity": 0.75},
            {"Wasted_on": None, "Quantity": 2},
        ])
    )
    monkeypatch.setattr(app_module, "supabase", client)

    chart = app_module.generateWeeklyGraph(7)

    assert chart == {
        "days": ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        "quantities": [0, 1.25, 0, 0, 0, 0.75, 0],
    }
    client.table.return_value.select.return_value.eq.assert_called_once_with("User_ID", 7)


def test_chart_endpoint_requires_authentication(monkeypatch):
    generate_chart = MagicMock()
    monkeypatch.setattr(app_module, "generateWeeklyGraph", generate_chart)

    response = app_module.app.test_client().get("/generateWeeklyGraphHome")

    assert response.status_code == 401
    assert response.get_json() == {"error": "Authentication required"}
    generate_chart.assert_not_called()


def test_chart_endpoint_uses_authenticated_user(monkeypatch):
    authenticated_client = MagicMock()
    authenticated_client.table.return_value.select.return_value.eq.return_value.execute.return_value = (
        SimpleNamespace(data=[
            {"Wasted_on": "2026-12-01", "Quantity": 1},
        ])
    )
    monkeypatch.setattr(app_module, "get_authenticated_user_id", lambda: 7)
    monkeypatch.setattr(app_module, "get_inventory_client", lambda: authenticated_client)

    response = app_module.app.test_client().get(
        "/generateWeeklyGraphHome",
        headers={"Authorization": "Bearer test-token"},
    )

    assert response.status_code == 200
    assert response.get_json() == {
        "success": True,
        "days": ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        "quantities": [0, 1, 0, 0, 0, 0, 0],
    }
    authenticated_client.table.assert_called_once_with("Waste_log")
    authenticated_client.table.return_value.select.return_value.eq.assert_called_once_with(
        "User_ID", 7
    )
