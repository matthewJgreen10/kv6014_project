from flask import Flask, render_template, request, redirect,jsonify,after_this_request

app = Flask(__name__)

@app.route('/')
def hello_world():
   return render_template("index.html")
@app.route('/inventory')
def inventory():
   data ={"teststring":"python"}
   return render_template("inventory.html",data=data)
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
    jsonResp = [{"id":0,"text":"Apples","expiry":"1 day to go"},{"id":1,"text": "Chicken Breasts","expiry":"2 days to go"}]
    return jsonify(jsonResp)
if __name__ == '__main__':
    app.run()