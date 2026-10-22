from flask import Flask, render_template
from flask_assets import Bundle, Environment

app = Flask(__name__)

files = Bundle('index.js', output = 'gen/main.js')
assets = Environment(app)
assets.register('main_js', files)

@app.route('/')
def hello_world():
   return render_template("index.html")

if __name__ == '__main__':
    app.run()