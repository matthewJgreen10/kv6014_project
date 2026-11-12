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

if __name__ == "__main__":
    
    print("Current Inventory:", get_inventory())