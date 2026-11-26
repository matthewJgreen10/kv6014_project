from flask import Flask, request, jsonify
from flask_cors import CORS
from supabase import create_client
from inventory import Inventory

app = Flask(__name__)
CORS(app)

# supabase connection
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
        return jsonify({'message': 'Account created', 'user': str(result.user.id)}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 400


# login route
@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    global inventory
    inventory =Inventory(supabase)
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

