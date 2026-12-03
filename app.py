from flask import Flask, render_template, request, redirect, jsonify, after_this_request, g, has_app_context
from flask_cors import CORS
from supabase import create_client
from User import User
import matplotlib.pyplot as plt
import numpy as np
from datetime import datetime, date, timedelta
from math import isfinite
app = Flask(__name__)
CORS(app)

@app.route('/')
def hello_world():
   return redirect('/login')
  
@app.route('/home')
def home():
   return render_template("index.html")
  
@app.route('/login')
def loginPage():
   return render_template("login.html")
  
@app.route('/signup')
def signupPage():
   return render_template("signup.html")

@app.route('/verify')
def verifyPage():
   return render_template("verify.html")

@app.route('/onboarding1')
def onboarding1():
   return render_template("onboarding1.html")

@app.route('/onboarding2')
def onboarding2():
   return render_template("onboarding2.html")

@app.route('/onboarding3')
def onboarding3():
   return render_template("onboarding3.html")

@app.route('/inventory')
def inventory():
   return render_template("inventory.html")

@app.route('/foodentry')
def foodEntry(): 
   return render_template("foodEntry.html")

@app.route('/insight')
def insight(): 
   return render_template("insight.html")

@app.route('/settings')
def settings(): 
   return render_template("settings.html")
@app.route('/settings/account')
def account(): 
   return render_template("account.html")
@app.route('/settings/notifications')
def notifications(): 
   return render_template("notifications.html")
@app.route('/settings/about')
def about(): 
   return render_template("about.html")

def generateWeeklyGraph():
    print(user.id)
    response = (supabase.table("Waste_log").select("*").eq("User_ID",user.id).execute())
    print(response.data)
    data = [0,0,0,0,0,0,0]
    for i in response.data:
        date = i["Wasted_on"]
        ans = datetime.strptime(date, "%Y-%m-%d")
        x = ans.weekday()
        data[x] = data[x] + i["Quantity"]
    bar_colors = ['tab:green', 'tab:green', 'tab:green', 'tab:green', 'tab:green', 'tab:green', 'tab:green']
    days = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]
    plt.bar(days, data,color=bar_colors)
    plt.savefig('static/image/plot.png')
@app.route('/generateWeeklyGraphHome', methods=['GET'])
def generateWeeklyGraphHome():
    @after_this_request
    def add_header(response):
        response.headers['Access-Control-Allow-Origin'] = '*'
        return response
    try:
        generateWeeklyGraph()
        jsonResp = [{"success":"True"}]
    except:
        jsonResp = [{"success":"False"}]
    return jsonify(jsonResp)
# ---------------- Leaderboard (SCRUM-48) ----------------
# Reads the Waste_log and User tables. READ ONLY: select only, never insert/update/delete.
# Score: eaten = +1, binned = -1.
# Each route returns [{id, name, score}] sorted highest score first (id = rank 1, 2, 3...).
# TODO: team to agree one database (this uses the FoodWaste project connection below).

def get_leaderboard(days=None):
    """days=None means all time, 7 means the last 7 days, 30 means the last 30 days."""
    logs = supabase.table("Waste_log").select("User_ID, Reason, Wasted_on").execute().data
    users = supabase.table("User").select("User_id, name").execute().data
    names = {u["User_id"]: u["name"] for u in users}  # User_ID -> name

    # only count logs on or after this date (no cutoff for all time)
    cutoff = date.today() - timedelta(days=days) if days else None

    scores = {}  # User_ID -> score
    for log in logs:
        if cutoff and (not log["Wasted_on"] or date.fromisoformat(log["Wasted_on"][:10]) < cutoff):
            continue
        reason = (log["Reason"] or "").strip().lower()
        points = 1 if reason == "eaten" else -1 if reason == "binned" else 0
        scores[log["User_ID"]] = scores.get(log["User_ID"], 0) + points

    # highest score first; equal scores in name order (A-Z)
    ranked = sorted(scores.items(), key=lambda item: (-item[1], names.get(item[0], "Unknown").lower()))
    return [{"id": rank, "name": names.get(user_id, "Unknown"), "score": score}
            for rank, (user_id, score) in enumerate(ranked, start=1)]

@app.route('/initialLeaderboard', methods=['GET'])
def initialLeaderboard():
    try:
        return jsonify(get_leaderboard())  # all time
    except Exception as error:
        print(f"Leaderboard error: {error}")
        return jsonify([]), 500

@app.route('/weeklyLeaderboard', methods=['GET'])
def weeklyLeaderboard():
    try:
        return jsonify(get_leaderboard(7))  # last 7 days
    except Exception as error:
        print(f"Leaderboard error: {error}")
        return jsonify([]), 500

@app.route('/monthlyLeaderboard', methods=['GET'])
def monthlyLeaderboard():
    try:
        return jsonify(get_leaderboard(30))  # last 30 days
    except Exception as error:
        print(f"Leaderboard error: {error}")
        return jsonify([]), 500

@app.route('/getUserName', methods=['GET'])
def getUserName():
    return get_profile_field("name")

@app.route('/getEmail', methods=['GET'])
def getEmail():
    return get_profile_field("email")
@app.route('/getTip', methods=['GET'])
def getTip():
    @after_this_request
    def add_header(response):
        response.headers['Access-Control-Allow-Origin'] = '*'
        return response
    try:
        response = (
                supabase.table("Educational_PopUp").select("*").execute())
        return jsonify(response.data[0])
    except Exception as error:  # database down, table missing, etc.
        print(f"could not read from Supabase: {error}")
        return jsonify({"error": str(error)}), 500

def get_access_token():
    authorization = request.headers.get("Authorization", "")
    if authorization.startswith("Bearer "):
        return authorization[7:].strip()
    return request.headers.get("X-Supabase-Token")


def get_inventory_client():
    if has_app_context():
        return getattr(g, "inventory_client", supabase)
    return supabase


@app.teardown_appcontext
def close_inventory_client(error=None):
    client = g.pop("inventory_client", None)
    if client is not None:
        client.postgrest.session.close()
        client.auth._http_client.close()


def get_authenticated_user_id():
    token = get_access_token()
    if not token:
        return None

    auth_result = supabase.auth.get_user(token)
    auth_user = getattr(auth_result, "user", None)
    if auth_user is None and isinstance(auth_result, dict):
        auth_user = auth_result.get("user")
    auth_user_id = getattr(auth_user, "id", None)
    if auth_user_id is None and isinstance(auth_user, dict):
        auth_user_id = auth_user.get("id")
    if not auth_user_id:
        raise ValueError("Invalid access token")

    client = create_client(SUPABASE_URL, SUPABASE_KEY)
    client.postgrest.auth(token)
    g.inventory_client = client
    result = client.table("User").select("User_id").eq("Auth_user_ID", str(auth_user_id)).execute()
    if not result.data:
        raise LookupError("User profile not found")
    return result.data[0]["User_id"]


def inventory_error(error):
    print(f"Inventory error: {error}")
    if isinstance(error, LookupError):
        return jsonify({"error": str(error)}), 404
    if str(error) == "Invalid access token":
        return jsonify({"error": str(error)}), 401
    if isinstance(error, (ValueError, KeyError)):
        return jsonify({"error": str(error)}), 400
    return jsonify({"error": "Inventory operation failed"}), 500


def get_profile_field(field):
    if not get_access_token():
        return jsonify({"error": "Authentication required"}), 401
    try:
        user_id = get_authenticated_user_id()
        response = (
            get_inventory_client()
            .table("User")
            .select(field)
            .eq("User_id", user_id)
            .execute()
        )
        if not response.data:
            return jsonify({"error": "User profile not found"}), 404
        return jsonify([{field: response.data[0].get(field)}])
    except LookupError as error:
        return jsonify({"error": str(error)}), 404
    except ValueError as error:
        return jsonify({"error": str(error)}), 401
    except Exception as error:
        print(f"Profile error: {error}")
        return jsonify({"error": "Could not load user profile"}), 500


def format_expiry(value):
    return str(value)[:10] if value else None


def serialize_inventory_row(row):
    product = row.get("Product") or {}
    location = row.get("Storage_location") or {}
    if isinstance(product, list):
        product = product[0] if product else {}
    if isinstance(location, list):
        location = location[0] if location else {}
    product_name = product.get("name") or row.get("name") or row.get("text")
    return {
        "id": row.get("ITEM_ID"),
        "text": product_name,
        "name": product_name,
        "expiry": format_expiry(row.get("EXPIRY_DATE")),
        "quantity": row.get("QUANTITY"),
        "category": product.get("category") or row.get("category"),
        "storage": location.get("name") or row.get("storage"),
        "location_id": row.get("LOCATION_ID"),
        "product_id": row.get("PRODUCT_ID"),
    }


def get_inventory(user_id):
    response = (
        get_inventory_client().table("FOOD_ITEM")
        .select("*, Product(name,category), Storage_location(name)")
        .eq("USER_ID", user_id)
        .execute()
    )
    combined = {}
    for row in response.data or []:
        item = serialize_inventory_row(row)
        key = (
            item["product_id"],
            item["expiry"],
            item["location_id"],
        )
        if key in combined:
            existing_quantity = combined[key]["quantity"]
            added_quantity = item["quantity"]
            combined[key]["quantity"] = (
                (float(existing_quantity) if existing_quantity is not None else 0)
                + (float(added_quantity) if added_quantity is not None else 0)
            )
            continue
        combined[key] = item
    return list(combined.values())


def find_or_create_product(payload):
    barcode = payload.get("barcode")
    name = payload.get("name") or payload.get("text") or payload.get("fnameForm")
    if isinstance(name, str):
        name = name.strip()
    category = payload.get("category")
    if not name:
        raise ValueError("Product name is required")

    if barcode:
        existing = get_inventory_client().table("Product").select("*").eq("barcode", barcode).execute()
        if existing.data:
            return existing.data[0]

    existing = get_inventory_client().table("Product").select("*").eq("name", name).execute()
    if existing.data:
        return existing.data[0]

    created = get_inventory_client().table("Product").insert({
        "name": name,
        "category": category,
        "barcode": barcode,
    }).execute()
    if not created.data:
        raise RuntimeError("Could not create product")
    return created.data[0]


def get_location_id(value):
    if isinstance(value, dict):
        value = value.get("id") or value.get("LOCATION_ID")
    if value is None:
        return None
    if isinstance(value, int) or str(value).isdigit():
        return int(value)

    locations = get_inventory_client().table("Storage_location").select("Location_id,name").execute()
    for location in locations.data or []:
        if str(location.get("name", "")).lower() == str(value).lower():
            return location["Location_id"]
    raise LookupError("Storage location not found")


def add_inventory_item(user_id, payload):
    quantity = payload.get("quantity", 1)
    try:
        quantity = float(quantity)
    except (TypeError, ValueError):
        raise ValueError("Quantity must be a number")
    if not isfinite(quantity) or quantity <= 0:
        raise ValueError("Quantity must be greater than zero")

    expiry = payload.get("expiry") or payload.get("expiry_date") or payload.get("expiryform")
    purchase_date = payload.get("purchase_date")
    location = payload.get("location_id")
    if location is None:
        location = payload.get("storage") or payload.get("storage_location")
    location_id = get_location_id(location) if location is not None else None

    product = find_or_create_product(payload)
    row = {
        "USER_ID": user_id,
        "PRODUCT_ID": product["product_id"],
        "LOCATION_ID": location_id,
        "QUANTITY": quantity,
        "PURCHASE_DATE": purchase_date,
        "EXPIRY_DATE": expiry,
        "STATUS": payload.get("status") or "active",
    }
    response = get_inventory_client().table("FOOD_ITEM").insert(row).execute()
    if not response.data:
        raise RuntimeError("Could not add inventory item")
    return serialize_inventory_row({
        **response.data[0],
        "Product": {"name": product["name"], "category": product.get("category")},
        "Storage_location": (
            {"name": payload.get("storage")}
            if payload.get("storage") else {}
        ),
    })


def get_owned_inventory_row(user_id, item_id):
    response = (
        get_inventory_client().table("FOOD_ITEM")
        .select("*, Product(name,category), Storage_location(name)")
        .eq("ITEM_ID", item_id)
        .eq("USER_ID", user_id)
        .execute()
    )
    if not response.data:
        raise LookupError("Inventory item not found")
    return response.data[0]


def edit_inventory_item(user_id, item_id, payload):
    row = get_owned_inventory_row(user_id, item_id)
    updates = {}
    product = None

    product_name = payload.get("name") or payload.get("text") or payload.get("fnameForm")
    if any(key in payload for key in ("name", "text", "fnameForm")) and not product_name:
        raise ValueError("Product name is required")
    if product_name:
        if isinstance(product_name, str):
            product_name = product_name.strip()
        if not product_name:
            raise ValueError("Product name is required")
        current_product = row.get("Product") or {}
        if isinstance(current_product, list):
            current_product = current_product[0] if current_product else {}
        product_payload = {**payload, "name": product_name}
        if not product_payload.get("category"):
            product_payload["category"] = current_product.get("category")
        product = find_or_create_product(product_payload)
        updates["PRODUCT_ID"] = product["product_id"]

    quantity = payload.get("quantity")
    if quantity is not None:
        try:
            quantity = float(quantity)
        except (TypeError, ValueError):
            raise ValueError("Quantity must be a number")
        if not isfinite(quantity) or quantity <= 0:
            raise ValueError("Quantity must be greater than zero")
        updates["QUANTITY"] = quantity

    expiry = payload.get("expiry") or payload.get("expiry_date") or payload.get("expiryform")
    if expiry is not None:
        updates["EXPIRY_DATE"] = expiry

    location = payload.get("location_id")
    if location is None:
        location = payload.get("storage") or payload.get("storage_location")
    if location is not None:
        updates["LOCATION_ID"] = get_location_id(location)

    status = payload.get("status")
    if status is not None:
        updates["STATUS"] = status
    if not updates:
        return serialize_inventory_row(row)

    response = (
        get_inventory_client().table("FOOD_ITEM")
        .update(updates)
        .eq("ITEM_ID", item_id)
        .eq("USER_ID", user_id)
        .execute()
    )
    if not response.data:
        raise RuntimeError("Could not edit inventory item")
    updated_row = {**row, **response.data[0]}
    if product is not None:
        updated_row["Product"] = {
            "name": product["name"],
            "category": product.get("category"),
        }
    return serialize_inventory_row(updated_row)


def consume_inventory_item(item_id, reason):
    if reason not in ("eaten", "binned"):
        raise ValueError("Invalid inventory action")

    response = get_inventory_client().rpc(
        "consume_inventory_item",
        {"p_item_id": item_id, "p_reason": reason},
    ).execute()
    if not response.data:
        raise RuntimeError("Could not consume inventory item")
    return response.data


@app.route('/initialInventory', methods=['GET'])
def initialInventory():
    token = get_access_token()
    if not token:
        return jsonify({"error": "Authentication required"}), 401
    try:
        user_id = get_authenticated_user_id()
        return jsonify(get_inventory(user_id))
    except Exception as error:
        response = inventory_error(error)
        return response


@app.route('/api/inventory', methods=['GET'])
def list_inventory_api():
    return initialInventory()


@app.route('/api/inventory', methods=['POST'])
@app.route('/addInventoryItem', methods=['POST'])
@app.route('/inventory/add', methods=['POST'])
def add_inventory_api():
    token = get_access_token()
    if not token:
        return jsonify({"error": "Authentication required"}), 401
    payload = request.get_json(silent=True) or request.form.to_dict()
    try:
        user_id = get_authenticated_user_id()
        item = add_inventory_item(user_id, payload)
        return jsonify(item), 201
    except Exception as error:
        return inventory_error(error)


@app.route('/api/inventory/<int:item_id>', methods=['PUT', 'PATCH'])
@app.route('/inventory/<int:item_id>', methods=['PUT', 'PATCH'])
@app.route('/editInventoryItem', methods=['POST'])
def edit_inventory_api(item_id=None):
    token = get_access_token()
    if not token:
        return jsonify({"error": "Authentication required"}), 401
    payload = request.get_json(silent=True) or request.form.to_dict()
    if item_id is None:
        item_id = payload.get("id") or payload.get("ITEM_ID") or request.form.get("id")
    try:
        item_id = int(item_id)
    except (TypeError, ValueError):
        return jsonify({"error": "A valid inventory item ID is required"}), 400
    try:
        user_id = get_authenticated_user_id()
        item = edit_inventory_item(user_id, item_id, payload)
        if request.endpoint == "edit_inventory_api" and request.method == "POST":
            return redirect('/inventory')
        return jsonify(item)
    except Exception as error:
        return inventory_error(error)


@app.route('/api/inventory/<int:item_id>/<string:reason>', methods=['POST'])
@app.route('/inventory/<int:item_id>/<string:reason>', methods=['POST'])
def consume_inventory_api(item_id, reason):
    reason = reason.lower()
    if reason not in ("eaten", "binned"):
        return jsonify({"error": "Reason must be eaten or binned"}), 400
    token = get_access_token()
    if not token:
        return jsonify({"error": "Authentication required"}), 401
    try:
        get_authenticated_user_id()
        result = consume_inventory_item(item_id, reason)
        return jsonify(result)
    except Exception as error:
        return inventory_error(error)


@app.route('/api/inventory/<int:item_id>/delete', methods=['POST', 'DELETE'])
@app.route('/deleteInventoryItem/<int:item_id>', methods=['POST', 'DELETE'])
def delete_inventory_api(item_id):
    token = get_access_token()
    if not token:
        return jsonify({"error": "Authentication required"}), 401
    try:
        user_id = get_authenticated_user_id()
        get_owned_inventory_row(user_id, item_id)
        get_inventory_client().table("FOOD_ITEM").delete().eq("ITEM_ID", item_id).eq("USER_ID", user_id).execute()
        return jsonify({"id": item_id, "success": True})
    except Exception as error:
        return inventory_error(error)
# supabase connection
# FoodWaste Supabase project (also used by the leaderboard). TODO: team to agree one database
SUPABASE_URL = "https://rbbbhqucabdvshbiaqak.supabase.co"
SUPABASE_KEY = "sb_publishable_rYZHj50517aIWUApOsxkrQ_tdgTEzcL"
global supabase
supabase = create_client(SUPABASE_URL, SUPABASE_KEY)


# signup route
@app.route('/api/signup', methods=['POST'])
def signup():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    name = data.get('name')

    try:
        # create user in supabase auth
        result = supabase.auth.sign_up({
            'email': email,
            'password': password,
            'options': {
                'data': {
                    'name': name
                }
            }
        })
        
        return jsonify({'message': 'Account created. Check your email for the verification code.', 'user': str(result.user.id)}), 201

    except Exception as e:
        print(f"Signup error: {e}")
        return jsonify({'error': str(e)}), 400


# verify OTP route
@app.route('/api/verify', methods=['POST'])
def verify_otp():
    data = request.get_json()
    email = data.get('email')
    token = data.get('token')

    try:
        result = supabase.auth.verify_otp({
            'email': email,
            'token': token,
            'type': 'signup'
        })
        resp = {'message': 'Email verified successfully'}
        if result.session:
            resp['token'] = result.session.access_token
        return jsonify(resp), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 400


# resend OTP route
@app.route('/api/resend-otp', methods=['POST'])
def resend_otp():
    data = request.get_json()
    email = data.get('email')

    try:
        supabase.auth.resend({
            'type': 'signup',
            'email': email
        })
        return jsonify({'message': 'Verification code resent'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 400


# login route
@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')

    try:
        result = supabase.auth.sign_in_with_password({
            'email': email,
            'password': password
        })
        global user
        user = User(supabase,result.user.email)
        return jsonify({
            'message': 'Login successful',
            'token': result.session.access_token,
            'user': str(result.user.id)
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 401

@app.route('/loggout')
def loggout():
    return redirect('/login')

# simple test route
@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok'})


if __name__ == '__main__':
    app.run(debug=True, host='127.0.0.1', port=5001)

