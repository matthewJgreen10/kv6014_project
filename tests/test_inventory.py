from datetime import date
from types import SimpleNamespace
from unittest.mock import MagicMock

import app as app_module


def inventory_supabase(rows=None, add_result=None):
    client = MagicMock()
    client.auth.get_user.return_value = SimpleNamespace(user=SimpleNamespace(id="auth-123"))

    def table(name):
        query = MagicMock()
        if name == "User":
            query.select.return_value.eq.return_value.execute.return_value = MagicMock(
                data=[{"User_id": 7}]
            )
        elif name == "FOOD_ITEM":
            base = query.select.return_value
            base.eq.return_value.eq.return_value.execute.return_value = MagicMock(
                data=[rows[0]] if rows else []
            )
            base.eq.return_value.execute.return_value = MagicMock(
                data=rows or []
            )
            query.insert.return_value.execute.return_value = MagicMock(
                data=add_result or []
            )
        elif name == "Waste_log":
            query.insert.return_value.execute.return_value = MagicMock(data=[{"Waste_id": 1}])
            client.waste_query = query
        return query

    client.table.side_effect = table
    return client


def auth_headers():
    return {"Authorization": "Bearer test-token"}


def test_initial_inventory_requires_authentication(monkeypatch):
    monkeypatch.setattr(app_module, "supabase", inventory_supabase())
    response = app_module.app.test_client().get("/initialInventory")
    assert response.status_code == 401


def test_initial_inventory_is_user_scoped(monkeypatch):
    rows = [{
        "ITEM_ID": 12,
        "USER_ID": 7,
        "PRODUCT_ID": 3,
        "LOCATION_ID": 2,
        "QUANTITY": 2.5,
        "EXPIRY_DATE": "2026-12-10T00:00:00+00:00",
        "Product": {"name": "Milk", "category": "Dairy"},
        "Storage_location": {"name": "Fridge"},
    }]
    monkeypatch.setattr(app_module, "supabase", inventory_supabase(rows))
    response = app_module.app.test_client().get("/initialInventory", headers=auth_headers())
    assert response.status_code == 200
    assert response.get_json() == [{
        "id": 12,
        "text": "Milk",
        "name": "Milk",
        "expiry": "2026-12-10",
        "quantity": 2.5,
        "category": "Dairy",
        "storage": "Fridge",
        "location_id": 2,
        "product_id": 3,
    }]


def test_binned_logs_full_remaining_quantity_then_deletes(monkeypatch):
    rows = [{
        "ITEM_ID": 12,
        "USER_ID": 7,
        "PRODUCT_ID": 3,
        "LOCATION_ID": 2,
        "QUANTITY": 2.5,
        "Product": {"name": "Milk", "category": "Dairy"},
        "Storage_location": {"name": "Fridge"},
    }]
    client = inventory_supabase(rows)
    monkeypatch.setattr(app_module, "supabase", client)

    response = app_module.app.test_client().post(
        "/api/inventory/12/binned", headers=auth_headers()
    )
    assert response.status_code == 200
    assert response.get_json() == {"id": 12, "success": True}
    assert client.waste_query.insert.call_count == 1


def test_duplicate_inventory_rows_are_combined(monkeypatch):
    rows = [
        {
            "ITEM_ID": 12,
            "USER_ID": 7,
            "PRODUCT_ID": 3,
            "LOCATION_ID": 1,
            "QUANTITY": 1,
            "EXPIRY_DATE": "2026-12-31",
            "Product": {"name": "Milk", "category": "Dairy"},
            "Storage_location": {"name": "Fridge"},
        },
        {
            "ITEM_ID": 13,
            "USER_ID": 7,
            "PRODUCT_ID": 3,
            "LOCATION_ID": 1,
            "QUANTITY": 2,
            "EXPIRY_DATE": "2026-12-31",
            "Product": {"name": "Milk", "category": "Dairy"},
            "Storage_location": {"name": "Fridge"},
        },
    ]
    monkeypatch.setattr(app_module, "supabase", inventory_supabase(rows))
    items = app_module.get_inventory(7)
    assert len(items) == 1
    assert items[0]["text"] == "Milk"
    assert items[0]["quantity"] == 3
