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

#@app.route('/initialLeaderboard', methods=['GET'])
#def initialLeaderboard():
 #   @after_this_request
 #   def add_header(response):
  #      response.headers['Access-Control-Allow-Origin'] = '*'
  #      return response
  #  jsonResp = [{"id":1,"name":"John Stephens","score":200},{"id":2,"name":"millie foremen","score":100},{"id":3,"name":"john foremen","score":100},{"id":4,"name":"todd","score":100},{"id":5,"name":"brian","score":100}]
   # return jsonify(jsonResp)

#@app.route('/weeklyLeaderboard', methods=['GET'])
#def weeklyLeaderboard():
    #@after_this_request
    #def add_header(response):
        #response.headers['Access-Control-Allow-Origin'] = '*'
        #return response
    #jsonResp = [{"id":1,"name":"weekly","score":200},{"id":2,"name":"millie foremen","score":100},{"id":3,"name":"john foremen","score":100},{"id":4,"name":"todd","score":100}]
    #return jsonify(jsonResp)

#@app.route('/monthlyLeaderboard', methods=['GET'])
#def dailyLeaderboard():
    #@after_this_request
    #def add_header(response):
        #response.headers['Access-Control-Allow-Origin'] = '*'
        #return response
    #jsonResp = [{"id":1,"name":"daily","score":200},{"id":2,"name":"millie foremen","score":100},{"id":3,"name":"john foremen","score":100},{"id":4,"name":"todd","score":100}]
    #return jsonify(jsonResp)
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
SUPABASE_URL = "https://rbbbhqucabdvshbiaqak.supabase.co"
SUPABASE_KEY = "sb_publishable_rYZHj50517aIWUApOsxkrQ_tdgTEzcL"
global supabase
supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

# leaderboard route (SCRUM-48), reuses the supabase connection above
from leaderboard import create_leaderboard_blueprint
app.register_blueprint(create_leaderboard_blueprint(lambda: supabase))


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

