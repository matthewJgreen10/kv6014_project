from flask import Flask, render_template, request, redirect,jsonify,after_this_request
from flask_cors import CORS
from supabase import create_client
from User import User
import matplotlib.pyplot as plt
import numpy as np
from datetime import datetime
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
    @after_this_request
    def add_header(response):
        response.headers['Access-Control-Allow-Origin'] = '*'
        return response
    jsonResp = [{"name":user.name}]
    return jsonify(jsonResp)

@app.route('/getEmail', methods=['GET'])
def getEmail():
    @after_this_request
    def add_header(response):
        response.headers['Access-Control-Allow-Origin'] = '*'
        return response
    jsonResp = [{"email":user.email}]
    return jsonify(jsonResp)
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

@app.route('/editInventoryItem', methods=['POST'])
def editInventoryItem():
    name = request.form.get("fnameForm")
    expiry = request.form.get("expiryform")
    return redirect('/inventory')

@app.route('/initialInventory', methods=['GET'])
def initialInventory():
    @after_this_request
    def add_header(response):
        response.headers['Access-Control-Allow-Origin'] = '*'
        return response
    jsonResp = [{"id":0,"text":"Apples","expiry":"1"},{"id":1,"text": "Chicken Breasts","expiry":"2"}]
    return jsonify(jsonResp)# supabase connection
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
        return jsonify({'message': 'Email verified successfully'}), 200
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
    app.run(debug=True, port=5000)

