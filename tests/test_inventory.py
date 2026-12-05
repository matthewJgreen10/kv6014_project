from types import SimpleNamespace
from unittest.mock import MagicMock

import app as app_module
import pytest


def inventory_supabase(rows=None, add_result=None):
    client = MagicMock()
    client.auth.get_user.return_value = SimpleNamespace(user=SimpleNamespace(id="auth-123"))
    client.food_queries = []
    client.rpc.return_value.execute.return_value = SimpleNamespace(
        data={"id": 12, "success": True}
    )

    def table(name):
        query = MagicMock()
        if name == "User":
            query.select.return_value.eq.return_value.execute.return_value = MagicMock(
                data=[{"User_id": 7}]
            )
        elif name == "FOOD_ITEM":
            client.food_queries.append(query)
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


def use_inventory_supabase(monkeypatch, client):
    monkeypatch.setattr(app_module, "supabase", client)
    monkeypatch.setattr(app_module, "create_client", lambda url, key: client)


def test_initial_inventory_requires_authentication(monkeypatch):
    monkeypatch.setattr(app_module, "supabase", inventory_supabase())
    response = app_module.app.test_client().get("/initialInventory")
    assert response.status_code == 401


@pytest.mark.parametrize("endpoint", ["/getUserName", "/getEmail"])
def test_profile_endpoints_require_authentication(monkeypatch, endpoint):
    monkeypatch.setattr(app_module, "supabase", inventory_supabase())
    response = app_module.app.test_client().get(endpoint)
    assert response.status_code == 401


@pytest.mark.parametrize(
    ("endpoint", "field", "value"),
    [("/getUserName", "name", "Ada"), ("/getEmail", "email", "ada@example.com")],
)
def test_profile_endpoints_return_authenticated_profile_field(
    monkeypatch, endpoint, field, value
):
    client = MagicMock()
    client.table.return_value.select.return_value.eq.return_value.execute.return_value = (
        SimpleNamespace(data=[{field: value}])
    )
    monkeypatch.setattr(app_module, "supabase", client)
    monkeypatch.setattr(app_module, "get_authenticated_user_id", lambda: 7)

    response = app_module.app.test_client().get(endpoint, headers=auth_headers())

    assert response.status_code == 200
    assert response.get_json() == [{field: value}]
    client.table.return_value.select.assert_called_once_with(field)
    client.table.return_value.select.return_value.eq.assert_called_once_with("User_id", 7)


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
    client = inventory_supabase(rows)
    use_inventory_supabase(monkeypatch, client)
    response = app_module.app.test_client().get("/initialInventory", headers=auth_headers())
    assert response.status_code == 200
    client.postgrest.auth.assert_called_once_with("test-token")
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


def test_add_inventory_item_creates_user_owned_row(monkeypatch):
    added_row = {
        "ITEM_ID": 12,
        "USER_ID": 7,
        "PRODUCT_ID": 4,
        "LOCATION_ID": 2,
        "QUANTITY": 2.0,
        "EXPIRY_DATE": "2026-12-10",
        "STATUS": "active",
    }
    client = inventory_supabase(add_result=[added_row])
    use_inventory_supabase(monkeypatch, client)
    monkeypatch.setattr(
        app_module,
        "find_or_create_product",
        lambda payload: {"product_id": 4, "name": "Milk", "category": "Dairy"},
    )

    response = app_module.app.test_client().post(
        "/api/inventory",
        headers=auth_headers(),
        json={"name": "Milk", "quantity": "2", "expiry": "2026-12-10", "location_id": 2},
    )

    assert response.status_code == 201
    assert response.get_json()["id"] == 12
    assert response.get_json()["product_id"] == 4
    client.food_queries[-1].insert.assert_called_once_with({
        "USER_ID": 7,
        "PRODUCT_ID": 4,
        "LOCATION_ID": 2,
        "QUANTITY": 2.0,
        "PURCHASE_DATE": None,
        "EXPIRY_DATE": "2026-12-10",
        "STATUS": "active",
    })


@pytest.mark.parametrize(
    ("storage", "location_id"),
    [("Fridge", 2), ("freezer", 3), (" Cupboard ", 4)],
)
def test_get_location_id_resolves_configured_storage_names(
    monkeypatch, storage, location_id
):
    client = MagicMock()
    client.table.return_value.select.return_value.execute.return_value = SimpleNamespace(
        data=[
            {"Location_id": 2, "name": "Fridge"},
            {"Location_id": 3, "name": "Freezer"},
            {"Location_id": 4, "name": "Cupboard"},
        ]
    )
    monkeypatch.setattr(app_module, "get_inventory_client", lambda: client)

    assert app_module.get_location_id(storage) == location_id


@pytest.mark.parametrize("reason", ["eaten", "binned"])
def test_consume_actions_use_atomic_database_function(monkeypatch, reason):
    client = inventory_supabase()
    use_inventory_supabase(monkeypatch, client)

    response = app_module.app.test_client().post(
        f"/api/inventory/12/{reason}", headers=auth_headers()
    )
    assert response.status_code == 200
    assert response.get_json() == {"id": 12, "success": True}
    client.rpc.assert_called_once_with(
        "consume_inventory_item",
        {"p_item_id": 12, "p_reason": reason},
    )


def test_delete_inventory_removes_only_owned_item(monkeypatch):
    row = {
        "ITEM_ID": 12,
        "USER_ID": 7,
        "PRODUCT_ID": 3,
        "QUANTITY": 1,
        "Product": {"name": "Milk", "category": "Dairy"},
    }
    client = inventory_supabase([row])
    use_inventory_supabase(monkeypatch, client)

    response = app_module.app.test_client().delete(
        "/api/inventory/12/delete", headers=auth_headers()
    )

    assert response.status_code == 200
    assert response.get_json() == {"id": 12, "success": True}
    delete_query = client.food_queries[-1].delete.return_value
    delete_query.eq.assert_called_once_with("ITEM_ID", 12)
    delete_query.eq.return_value.eq.assert_called_once_with("USER_ID", 7)


def test_consuming_rejects_invalid_reason_without_rpc(monkeypatch):
    client = MagicMock()
    monkeypatch.setattr(app_module, "get_inventory_client", lambda: client)

    with pytest.raises(ValueError, match="Invalid inventory action"):
        app_module.consume_inventory_item(13, "discarded")

    client.rpc.assert_not_called()


def test_edit_inventory_updates_product_and_item_fields(monkeypatch):
    row = {
        "ITEM_ID": 12,
        "USER_ID": 7,
        "PRODUCT_ID": 3,
        "QUANTITY": 1,
        "EXPIRY_DATE": "2026-12-10",
        "Product": {"name": "Milk", "category": "Dairy"},
        "Storage_location": {"name": "Fridge"},
    }
    updated_row = {
        **row,
        "PRODUCT_ID": 4,
        "QUANTITY": 2.5,
        "EXPIRY_DATE": "2026-12-20",
    }
    client = MagicMock()
    client.table.return_value.update.return_value.eq.return_value.eq.return_value.execute.return_value = (
        SimpleNamespace(data=[updated_row])
    )
    monkeypatch.setattr(app_module, "supabase", client)
    monkeypatch.setattr(app_module, "get_owned_inventory_row", lambda user_id, item_id: row)
    monkeypatch.setattr(
        app_module,
        "find_or_create_product",
        lambda payload: {"product_id": 4, "name": payload["name"], "category": "Dairy"},
    )

    item = app_module.edit_inventory_item(
        7,
        12,
        {"name": "Oat milk", "quantity": "2.5", "expiry": "2026-12-20"},
    )

    assert item["text"] == "Oat milk"
    assert item["quantity"] == 2.5
    assert item["expiry"] == "2026-12-20"
    client.table.return_value.update.assert_called_once_with({
        "PRODUCT_ID": 4,
        "QUANTITY": 2.5,
        "EXPIRY_DATE": "2026-12-20",
    })


def test_edit_inventory_rejects_nonpositive_quantity(monkeypatch):
    row = {"ITEM_ID": 12, "USER_ID": 7, "QUANTITY": 1}
    client = MagicMock()
    monkeypatch.setattr(app_module, "supabase", client)
    monkeypatch.setattr(app_module, "get_owned_inventory_row", lambda user_id, item_id: row)

    for quantity in ("0", "-1", "nan", "inf"):
        with pytest.raises(ValueError, match="greater than zero"):
            app_module.edit_inventory_item(7, 12, {"quantity": quantity})
    client.table.assert_not_called()


@pytest.mark.parametrize("quantity", ["0", "-1", "nan", "inf"])
def test_add_inventory_rejects_nonpositive_quantity(monkeypatch, quantity):
    client = MagicMock()
    monkeypatch.setattr(app_module, "supabase", client)

    with pytest.raises(ValueError, match="greater than zero"):
        app_module.add_inventory_item(7, {"name": "Milk", "quantity": quantity})
    client.table.assert_not_called()
