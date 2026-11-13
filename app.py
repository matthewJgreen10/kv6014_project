from flask import Flask, request, jsonify,render_template
from flask_cors import CORS
from supabase import create_client

app = Flask(__name__)
CORS(app)

@app.route('/')
def hello_world():
   return render_template("index.html")
@app.route('/inventory')
def inventory():
   return render_template("inventory.html")
@app.route('/account_creation')
def accountCreation(): 
   return render_template("account_creation.html")
@app.route('/foodentry')
def foodEntry(): 
   return render_template("foodEntry.html")
# supabase connection
SUPABASE_URL = "https://mngykllkcylssjhhorit.supabase.co"
SUPABASE_KEY = "sb_publishable_TZkwB9lHFKLqHkZX9DHmVg_oyNDCFbr"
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
        return jsonify({
            'message': 'Login successful',
            'token': result.session.access_token,
            'user': str(result.user.id)
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 401


# simple test route
@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok'})


if __name__ == '__main__':
    app.run(debug=True, port=5000)

