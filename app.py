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

#Forgot Password page
@app.route('/forgot-password')
def forgot_password_page():
    return render_template("forgot_password.html")

#Check your email page
@app.route('/verify-code')
def verify_code_page():
    return render_template("verify_code.html")

#Reset Password page
@app.route('/reset-password')
def reset_password_page():
    return render_template("reset_password.html")

#Password changed page
@app.route('/password-changed')
def password_changed_page():
    return render_template("password_changed.html")

@app.route('/login')
def loginPage(): 
   return render_template("login.html")

#Home page
@app.route('/home')
def home_page(): 
   return render_template("index.html")

#Signup page
@app.route('/signup')
def signupPage():
    return render_template("signup.html")

@app.route('/foodentry')
def foodEntry(): 
   return render_template("foodEntry.html")
# supabase connection
SUPABASE_URL = "https://rbbbhqucabdvshbiaqak.supabase.co"
SUPABASE_KEY = "sb_publishable_rYZHj50517aIWUApOsxkrQ_tdgTEzcL"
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


# forgot password route
@app.route('/api/forgot-password', methods=['POST'])
def forgot_password():
    data = request.get_json()
    email = data.get('email')

    if not email:
        return jsonify({'error': 'Email is required'}), 400

    try:
       #Ask Supabase to send a password reset email
        supabase.auth.reset_password_for_email(
            email,
            {
                'redirect_to': 'http://localhost:5000/reset-password'
            }
        )
       
        return jsonify({
            'message': 'If the account exists, a password reset email has been sent.'
        }), 200

    except Exception as e:
        print("Password reset error:", str(e), flush=True)
        return jsonify({
            'error': 'Failed to send password reset email. Please try again.'
        }), 500



# simple test route
@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok'})

if __name__ == '__main__':
    app.run(debug=False, port=5000)

