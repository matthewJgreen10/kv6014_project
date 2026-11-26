from flask import Flask, render_template, request, redirect,jsonify,after_this_request
from flask_cors import CORS
from supabase import create_client
from User import User
from datetime import date, timedelta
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
supabase = create_client(SUPABASE_URL, SUPABASE_KEY)


# ---------------- Daily quiz (SCRUM-46) ----------------
# Reads Daily_questions(question_id, question_text, category, active_date)
# and saves answers to Question_Response(user_id, question_id, answer, answered_on).
# TODO (team): Daily_questions has no correct answer or options yet. Add a text column
# "correct_answer" (and optionally "options"), and change question_text from int8 to text.
CORRECT_ANSWER_COLUMN = "correct_answer"  # ASSUMED column, does not exist yet
POINTS_FOR_CORRECT = 1  # same size as one "eaten" on the leaderboard

def is_correct(given, correct):
    """Compare answers ignoring case and spaces at the ends."""
    return str(given).strip().lower() == str(correct).strip().lower()

@app.route('/dailyQuiz', methods=['GET'])
def dailyQuiz():
    try:
        rows = (supabase.table("Daily_questions").select("*")
                .eq("active_date", date.today().isoformat()).execute().data)
        # never send the correct answer to the browser
        return jsonify([{"question_id": q["question_id"],
                         "question_text": q["question_text"],
                         "category": q.get("category"),
                         "options": q.get("options") or []}  # empty until the team adds options
                        for q in rows])  # [] means no question today
    except Exception as error:
        print(f"Daily quiz error: {error}")
        return jsonify([]), 500

@app.route('/submitQuiz', methods=['POST'])
def submitQuiz():
    # the logged-in user comes from the global `user` set by /api/login, never from the form
    current_user = globals().get("user")
    if current_user is None:
        return jsonify({"error": "please log in first"}), 401
    user_id = current_user.id

    data = request.get_json(silent=True) or {}
    question_id, answer = data.get("question_id"), data.get("answer")
    if question_id is None or answer is None:
        return jsonify({"error": "question_id and answer are required"}), 400
    try:
        rows = (supabase.table("Daily_questions").select("*")
                .eq("question_id", question_id).execute().data)
        if not rows:
            return jsonify({"error": "question not found"}), 404
        correct_answer = rows[0].get(CORRECT_ANSWER_COLUMN)
        if correct_answer is None:
            return jsonify({"error": "this question has no correct answer saved yet"}), 500

        correct = is_correct(answer, correct_answer)
        # save the user's answer
        supabase.table("Question_Response").insert({
            "user_id": user_id,
            "question_id": question_id,
            "answer": str(answer),
            "answered_on": date.today().isoformat(),
        }).execute()
        points = POINTS_FOR_CORRECT if correct else 0
        if correct:
            # add the points to the logged-in user's User.score
            # (RLS "Users can update their own profile" allows this for their own row only)
            rows = supabase.table("User").select("score").eq("User_id", user_id).execute().data
            new_score = ((rows[0]["score"] if rows else 0) or 0) + points  # empty score counts as 0
            updated = (supabase.table("User").update({"score": new_score})
                       .eq("User_id", user_id).execute().data)
            if not updated:  # RLS blocks silently: 0 rows changed, no error
                print(f"Submit quiz: score not saved for user {user_id}")
                return jsonify({"error": "answer saved but the score could not be updated"}), 500
        return jsonify({"correct": correct, "points": points})
    except Exception as error:
        print(f"Submit quiz error: {error}")
        return jsonify({"error": "could not mark the answer"}), 500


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
        
        return jsonify({'message': 'Account created', 'user': str(result.user.id)}), 201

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

