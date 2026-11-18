from datetime import date

from flask import Flask, render_template_string, request

from inventory import supabase

app = Flask(__name__)

PAGE = """
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Add a product from a receipt</title>
  <style>
    body { font-family: sans-serif; max-width: 32rem; margin: 2rem auto; padding: 0 1rem; }
    label { display: block; margin-top: 1rem; font-weight: 600; }
    input, button { box-sizing: border-box; width: 100%; padding: 0.7rem; margin-top: 0.3rem; }
    button { margin-top: 1.25rem; }
    .message { color: #176b3a; }
    .error { color: #a11; }
  </style>
</head>
<body>
  <h1>Add a product from a receipt</h1>
  <p>Enter one product at a time. This simple form does not scan or read the receipt.</p>
  {% if message %}<p class="message" role="status">{{ message }}</p>{% endif %}
  {% if error %}<p class="error" role="alert">{{ error }}</p>{% endif %}
  <form method="post">
    <label for="name">Product name</label>
    <input id="name" name="name" required>

    <label for="category">Category</label>
    <input id="category" name="category" required>

    <label for="shelf_life_days">Typical shelf life (days)</label>
    <input id="shelf_life_days" name="shelf_life_days"
           type="number" min="1" step="1" required>

    <label for="expiry_date">Expiry date</label>
    <input id="expiry_date" name="expiry_date" type="date" required>

    <label for="quantity">Quantity</label>
    <input id="quantity" name="quantity" type="number"
           min="1" step="1" value="1" required>

    <button type="submit">Save product</button>
  </form>
</body>
</html>
"""


def save_receipt_item(form):
    name = form.get("name", "").strip()
    category = form.get("category", "").strip()
    shelf_life = form.get("shelf_life_days", "")
    expiry_date = form.get("expiry_date", "")
    quantity = form.get("quantity", "")

    if not name or not category:
        raise ValueError("Product name and category are required.")

    try:
        shelf_life_days = int(shelf_life)
        quantity_value = int(quantity)
        date.fromisoformat(expiry_date)
    except ValueError as error:
        raise ValueError(
            "Enter whole numbers for shelf life and quantity, and a valid expiry date."
        ) from error

    if shelf_life_days <= 0 or quantity_value <= 0:
        raise ValueError("Shelf life and quantity must be greater than zero.")

    product = {
        "name": name,
        "category": category,
        "typical_shelf_life_days": shelf_life_days,
        "expiry_date": expiry_date,
        "quantity": quantity_value,
    }
    response = supabase.table("Product").insert(product).execute()
    if not response.data:
        raise RuntimeError("Supabase did not return the saved product.")
    return response.data


@app.route("/", methods=["GET", "POST"])
def receipt_page():
    if request.method == "GET":
        return render_template_string(PAGE)

    try:
        save_receipt_item(request.form)
    except ValueError as error:
        return render_template_string(PAGE, error=str(error)), 400

    return render_template_string(PAGE, message="Product added to inventory.")


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5002, debug=False)
