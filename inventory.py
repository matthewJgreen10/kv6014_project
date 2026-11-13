import os
from supabase import create_client, Client

SUPABASE_URL = os.environ.get("SUPABASE_URL", "https://rbbbhqucabdvshbiaqak.supabase.co")
SUPABASE_KEY = os.environ.get("SUPABASE_KEY", "sb_publishable_rYZHj50517aIWUApOsxkrQ_tdgTEzcL")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

def get_inventory():
    """Fetch all products and their current stock levels."""
    response = supabase.table("Product").select("*").execute() # Make sure table name matches your database (e.g., products)
    return response.data

def add_product(name, category, shelf_life_days):
    """Insert a new product into the Product table."""
    response = supabase.table("Product").insert({
        "name": name,
        "category": category,
        "typical_shelf_life_days": shelf_life_days
    }).execute()
    return response.data

def increase_quantity(item_id: int, amount: int):
    """Increase the stock quantity of an existing item by a given amount."""
    current = supabase.table("Product").select("quantity").eq("id", item_id).single().execute()
    new_quantity = current.data["quantity"] + amount

    response = (
        supabase.table("Product")
        .update({"quantity": new_quantity})
        .eq("id", item_id)
        .execute()
    )
    return response.data


def decrease_quantity(item_id: int, amount: int):
    """Decrease the stock quantity of an item, preventing negative stock."""
    current = supabase.table("Product").select("quantity").eq("id", item_id).single().execute()
    current_qty = current.data["quantity"]

    if current_qty < amount:
        raise ValueError(f"Not enough stock. Current quantity is {current_qty}.")

    new_quantity = current_qty - amount
    response = (
        supabase.table("Product")
        .update({"quantity": new_quantity})
        .eq("id", item_id)
        .execute()
    )
    return response.data

def remove_item(item_id: int):
    """Delete an item completely from the Product table."""
    response = supabase.table("Product").delete().eq("id", item_id).execute()
    return response.data


if __name__ == "__main__":
    
    print("Current Inventory:", get_inventory())
     # 1. Add a new product
    print("Added:", add_product("", "", 3))

    # 2. Increase quantity of product with id=1 by 5
    print("Increased:", increase_quantity(1, 5))

    # 3. Decrease quantity of product with id=1 by 3
    print("Decreased:", decrease_quantity(1, 3))

    # 4. Remove product with id=1
    print("Removed:", remove_item(1))
