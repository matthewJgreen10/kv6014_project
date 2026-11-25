from datetime import date
import json
from urllib.parse import quote
from urllib.request import Request, urlopen

import cv2
import numpy as np
from flask import Flask, render_template_string, request

from inventory import authenticate_supabase, supabase

app = Flask(__name__)


PAGE = """
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Add a product</title>
  <style>
    body { font-family: sans-serif; max-width: 34rem; margin: 2rem auto; padding: 0 1rem; }
    label { display: block; margin-top: 1rem; font-weight: 600; }
    input, button { box-sizing: border-box; width: 100%; padding: 0.8rem; margin-top: 0.35rem; }
    button { margin-top: 1.25rem; }
    .message { color: #176b3a; }
    .error { color: #a11; }
  </style>
</head>
<body>
  <h1>Scan and add food</h1>
  <p>Take a barcode photo, then enter the product details.</p>
  {% if message %}<p class="message" role="status">{{ message }}</p>{% endif %}
  {% if error %}<p class="error" role="alert">{{ error }}</p>{% endif %}
  <form method="post" enctype="multipart/form-data">
    <label for="image">Barcode photo</label>
    <input id="image" name="image" type="file" accept="image/*"
           capture="environment">
    <label for="barcode">Barcode number ( fallback)</label>
    <input id="barcode" name="barcode" inputmode="numeric"
           placeholder="3017620422003">
    <label for="name">Product name</label>
    <input id="name" name="name" value="{{ name or '' }}">
    <label for="category">Category</label>
    <input id="category" name="category" value="{{ category or '' }}">
    <label for="shelf_life_days">Typical shelf life (days)</label>
    <input id="shelf_life_days" name="shelf_life_days" type="number"
           min="1" step="1" required>
    <label for="expiry_date">Expiry date (not saved yet)</label>
    <input id="expiry_date" name="expiry_date" type="date">
    <label for="quantity">Quantity (not saved yet)</label>
    <input id="quantity" name="quantity" type="number" min="1" step="1"
           value="1" required>
    <button type="submit">Scan and add product</button>
  </form>
</body>
</html>
"""


def decode_barcode(image_bytes: bytes) -> str:
    """Decode a barcode from a photo captured by a mobile device."""
    if not image_bytes:
        raise ValueError("A barcode image is required.")
    if not hasattr(cv2, "barcode_BarcodeDetector"):
        raise RuntimeError("Install opencv-contrib-python to enable barcode decoding.")

    encoded_image = np.frombuffer(image_bytes, dtype=np.uint8)
    image = cv2.imdecode(encoded_image, cv2.IMREAD_COLOR)
    if image is None:
        raise ValueError("The uploaded file is not a readable image.")

    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    _, thresholded = cv2.threshold(
        gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU
    )

    height, width = gray.shape
    scale = 3 if max(height, width) < 1200 else 1
    variants = []
    if scale > 1:
        variants.append(cv2.resize(gray, None, fx=scale, fy=scale,
                                   interpolation=cv2.INTER_CUBIC))
    variants.extend([gray, thresholded])

    detector = cv2.barcode_BarcodeDetector()
    for variant in variants:
        _, decoded_values, _, _ = detector.detectAndDecodeWithType(variant)
        for value in decoded_values or ():
            if value:
                return value

    raise ValueError(
        "No readable barcode was found. Try closer, flatter, brighter lighting "
        "with all bars in frame, or enter the barcode number below."
    )


def lookup_product(barcode: str):
    """Look up a barcode in Open Food Facts and return name/category values."""
    url = (
        "https://world.openfoodfacts.org/api/v2/product/"
        f"{quote(barcode, safe='')}.json"
        "?fields=product_name,categories_tags"
    )
    request = Request(
        url,
        headers={
            "User-Agent": "InventoryApp/1.0 ( food inventory )",
        },
    )

    try:
        with urlopen(request, timeout=10) as response:
            data = json.loads(response.read().decode("utf-8"))
    except Exception as error:
        raise RuntimeError("Open Food Facts could not be reached.") from error

    if data.get("status") != 1:
        return None

    product = data.get("product", {})
    name = product.get("product_name", "").strip()
    categories = product.get("categories_tags", [])

    category = ""
    if categories:
        category = categories[0].replace("en:", "", 1).replace("-", " ").strip()

    return {"name": name, "category": category}


def add_product_from_image(
    image_bytes: bytes,
    name: str,
    category: str,
    shelf_life_days: int,
    expiry_date: str,
    quantity: int,
    barcode: str = "",
):
    """Decode a mobile photo and insert the product into Supabase."""
    if shelf_life_days <= 0 or quantity <= 0:
        raise ValueError("Shelf life and quantity must be greater than zero.")
    try:
        date.fromisoformat(expiry_date)
    except ValueError as error:
        raise ValueError("Expiry date must use YYYY-MM-DD format.") from error

    barcode = barcode.strip() if barcode else decode_barcode(image_bytes)
    if not barcode:
        raise ValueError("Enter a barcode number or upload a barcode photo.")

    known_product = lookup_product(barcode)
    if known_product:
        name = name.strip() or known_product["name"]
        category = category.strip() or known_product["category"]

    if not name or not category:
        raise ValueError(
            "The barcode was found, but product name and category could not "
            "be filled automatically. Enter them in the form."
        )

    product = {
        "name": name.strip(),
        "category": category.strip(),
        "typical_shelf_life_days": shelf_life_days,
    }
    response = supabase.table("Product").insert(product).execute()
    if not response.data:
        raise RuntimeError("Supabase did not return the saved product.")

    return barcode, response.data[0]


@app.route("/", methods=["GET", "POST"])
def scanner_page():
    if request.method == "GET":
        return render_template_string(PAGE)

    image = request.files.get("image")
    barcode = request.form.get("barcode", "").strip()
    if (image is None or not image.filename) and not barcode:
        return render_template_string(
            PAGE,
            error="Choose a barcode photo or enter the barcode number.",
        ), 400

    try:
        shelf_life_days = int(request.form.get("shelf_life_days", ""))
        quantity = int(request.form.get("quantity", ""))
    except ValueError:
        return render_template_string(
            PAGE,
            error="Shelf life and quantity must be whole numbers.",
        ), 400

    name = request.form.get("name", "").strip()
    category = request.form.get("category", "").strip()

    if barcode and (not name or not category):
        try:
            known_product = lookup_product(barcode)
            if known_product:
                name = name or known_product["name"]
                category = category or known_product["category"]
        except RuntimeError:
            pass

    try:
        authenticate_supabase()
        barcode, _ = add_product_from_image(
            image_bytes=image.read() if image and image.filename else b"",
            name=name,
            category=category,
            shelf_life_days=shelf_life_days,
            expiry_date=request.form.get("expiry_date", ""),
            quantity=quantity,
            barcode=barcode,
        )
    except (ValueError, RuntimeError) as error:
        return render_template_string(
            PAGE,
            error=str(error),
            name=name,
            category=category,
        ), 400
    except Exception as error:
        return render_template_string(
            PAGE,
            error=f"Inventory save failed: {error}",
            name=name,
            category=category,
        ), 500

    return render_template_string(
        PAGE,
        message=f"Product saved with barcode {barcode}.",
        name=name,
        category=category,
    )


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001, debug=False)
