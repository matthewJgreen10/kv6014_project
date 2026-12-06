# kv6014_project

## How to run


### 1. Install backend dependencies
```bash
pip install flask
pip install flask_cors
pip install supabase
```
### 2. Start the backend server
```bash
export GEMINI_API_KEY="your-google-ai-studio-key"
python app.py
```
The food-waste assistant uses Gemini 4 Hydrogen through Google's Gemini API
free tier. Create a key in [Google AI Studio](https://aistudio.google.com/apikey)
and keep it server-side; never put it in frontend code or commit it. The free
tier has usage limits, and Google may use free-tier prompts to improve its
products. When a user sends a chat message, their current food names, quantities
and expiry dates are sent to Google to generate suggestions.

### 3. Open in browser
Go to http://127.0.0.1:5001/login

## Database permissions

To allow Eaten and Binned actions to record waste safely, run
[`database/allow_own_inventory_consumption.sql`](database/allow_own_inventory_consumption.sql)
in the Supabase SQL Editor for the project configured in `app.py`. The
`consume_inventory_item` database function verifies the signed-in user's
ownership, then records the waste and deletes the inventory row atomically.
The SQL also defines ownership policies for direct waste-log inserts and
inventory deletion.
