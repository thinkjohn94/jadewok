import os
import sqlite3
import json
from datetime import datetime
from flask import Flask, render_template, request, jsonify

app = Flask(__name__)
DB_PATH = os.path.join(os.path.dirname(__file__), 'orders.db')

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    conn.execute('''CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        phone TEXT NOT NULL,
        address TEXT,
        items TEXT NOT NULL,
        total REAL NOT NULL,
        created_at TEXT NOT NULL,
        status TEXT DEFAULT 'pending'
    )''')
    conn.commit()
    conn.close()

init_db()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/menu')
def menu():
    return render_template('menu.html')

@app.route('/cart')
def cart():
    return render_template('cart.html')

@app.route('/api/order', methods=['POST'])
def place_order():
    data = request.get_json()
    name = data.get('name', '').strip()
    phone = data.get('phone', '').strip()
    address = data.get('address', '').strip()
    items = data.get('items', [])
    total = data.get('total', 0)

    if not name or not phone or not items:
        return jsonify({'error': 'Name, phone, and items are required'}), 400

    conn = get_db()
    cur = conn.execute(
        'INSERT INTO orders (name, phone, address, items, total, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        (name, phone, address, json.dumps(items), total, datetime.now().isoformat())
    )
    order_id = cur.lastrowid
    conn.commit()
    conn.close()

    # Build SMS
    items_text = '\n'.join(f"  {i['qty']}x {i['name']} — ${i['price']:.2f}" for i in items)
    sms_body = (
        f"🍜 New Order #{order_id} from {name}\n"
        f"{items_text}\n"
        f"Total: ${total:.2f}\n"
        f"Phone: {phone}\n"
        f"Address: {address or 'Pickup'}"
    )

    # Send SMS via Twilio
    sms_sent = False
    try:
        from twilio.rest import Client
        account_sid = os.environ.get('TWILIO_ACCOUNT_SID')
        auth_token = os.environ.get('TWILIO_AUTH_TOKEN')
        from_number = os.environ.get('TWILIO_PHONE_NUMBER')
        to_number = os.environ.get('OWNER_PHONE', '+17143576887')
        if account_sid and auth_token and from_number:
            client = Client(account_sid, auth_token)
            client.messages.create(body=sms_body, from_=from_number, to=to_number)
            sms_sent = True
    except Exception as e:
        print(f"SMS error: {e}")

    return jsonify({
        'success': True,
        'order_id': order_id,
        'sms_sent': sms_sent,
        'message': f'Order #{order_id} placed successfully!'
    })

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
