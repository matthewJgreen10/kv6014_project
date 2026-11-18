import os
from supabase import create_client, Client

SUPABASE_URL = os.environ.get("SUPABASE_URL", "https://rbbbhqucabdvshbiaqak.supabase.co")
SUPABASE_KEY = os.environ.get("SUPABASE_KEY", "sb_publishable_rYZHj50517aIWUApOsxkrQ_tdgTEzcL")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)


class Inventory:
    """Manage products and stock in the Product table"""

    def __init__(self, client=None):
        self.client = client if client is not None else supabase
        self.items = {}

    def get_inventory(self):
        """Fetch all products and their current stock levels"""
        response = self.client.table("Product").select("*").execute()
        self.items = {
            product["product_id"]: product
            for product in response.data
            if "product_id" in product
        }
        return response.data

    def add_product(self, name, category, shelf_life_days, expiry_date: str):
        """Insert a product with its required expiry date"""
        if not expiry_date:
            raise ValueError("An expiry date is required")

        product = {
            "name": name,
            "category": category,
            "typical_shelf_life_days": shelf_life_days,
            "expiry_date": expiry_date,
        }

        response = self.client.table("Product").insert(product).execute()
        for product in response.data:
            if "product_id" in product:
                self.items[product["product_id"]] = product
        return response.data

    def increase_quantity(self, item_id: int, amount: int):
        """Increase the stock quantity of an existing item by a given amount."""
        if amount <= 0:
            raise ValueError("Amount must be greater than zero.")

        current = (
            self.client.table("Product")
            .select("quantity")
            .eq("product_id", item_id)
            .single()
            .execute()
        )
        new_quantity = current.data["quantity"] + amount

        response = (
            self.client.table("Product")
            .update({"quantity": new_quantity})
            .eq("product_id", item_id)
            .execute()
        )
        if item_id in self.items:
            self.items[item_id]["quantity"] = new_quantity
        return response.data

    def decrease_quantity(self, item_id: int, amount: int):
        """Decrease stock without allowing the quantity to become negative"""
        if amount <= 0:
            raise ValueError("Amount must be greater than zero.")

        current = (
            self.client.table("Product")
            .select("quantity")
            .eq("product_id", item_id)
            .single()
            .execute()
        )
        current_qty = current.data["quantity"]

        if current_qty < amount:
            raise ValueError(f"Not enough stock. Current quantity is {current_qty}.")

        new_quantity = current_qty - amount
        response = (
            self.client.table("Product")
            .update({"quantity": new_quantity})
            .eq("product_id", item_id)
            .execute()
        )
        if item_id in self.items:
            self.items[item_id]["quantity"] = new_quantity
        return response.data

    def remove_item(self, item_id: int):
        """Delete an item completely from the Product table."""
        response = (
            self.client.table("Product")
            .delete()
            .eq("product_id", item_id)
            .execute()
        )
        self.items.pop(item_id, None)
        return response.data


if __name__ == "__main__":
    inventory = Inventory()

    print("Current Inventory:", inventory.get_inventory())
    # 1. Add a new product
    print("Added:", inventory.add_product("", "", 3, "2026-11-21"))

    # 2. Increase quantity of product with product_id=1 by 5
    print("Increased:", inventory.increase_quantity(1, 5))

    # 3. Decrease quantity of product with product_id=1 by 3
    print("Decreased:", inventory.decrease_quantity(1, 3))

    # 4. Remove product with product_id=1
    print("Removed:", inventory.remove_item(1))
 