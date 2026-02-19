# Jade Wok 萬里香 — Restaurant Website

Professional online ordering website for Jade Wok Chinese restaurant in LA Chinatown.

## Features
- 🍜 Full menu with 85+ items organized by category
- 🛒 Shopping cart with add/remove/quantity management
- 📱 Mobile-first responsive design (red/gold Chinese aesthetic)
- 📲 SMS order notifications via Twilio
- 💾 SQLite order storage
- 🚀 One-click Replit deployment

## Deploy to Replit

1. Create a new Replit → Import from GitHub (or upload files)
2. Set these **Secrets** in Replit:
   - `TWILIO_ACCOUNT_SID` — Your Twilio Account SID
   - `TWILIO_AUTH_TOKEN` — Your Twilio Auth Token
   - `TWILIO_PHONE_NUMBER` — Your Twilio phone number (e.g. `+12135551234`)
   - `OWNER_PHONE` — Phone to receive order SMS (default: `+17143576887`)
3. Click **Run** — site will be live at your Replit URL

## Local Development

```bash
pip install -r requirements.txt
python app.py
# Visit http://localhost:5000
```

## SMS Format
```
🍜 New Order #1 from John
  2x Kung Pao Chicken — $14.75
  1x Beef Fried Rice — $13.25
Total: $42.75
Phone: (213) 555-1234
Address: 123 Main St, LA 90012
```

## Tech Stack
- **Backend:** Python Flask
- **Database:** SQLite
- **SMS:** Twilio
- **Frontend:** Vanilla HTML/CSS/JS
- **Hosting:** Replit
