from flask import Flask, render_template
from flask_assets import Bundle, Environment

app = Flask(__name__)

@app.route('/')
def hello_world():
   return render_template("index.html")
@app.route('/inventory')
def inventory():
   return render_template("inventory.html")

if __name__ == '__main__':
    app.run()