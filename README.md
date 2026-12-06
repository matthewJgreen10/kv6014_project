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
The food-waste assistant uses the Google AI Studio API.
Barcode scanning uses the Open Food Facts API.

### 3. Open in browser
Go to http://127.0.0.1:5001/login
