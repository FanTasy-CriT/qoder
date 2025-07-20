# FastAPI + Stripe Subscription & 7-Day Free Trial Guide

## Overview
This guide explains how to implement a single-plan subscription system with a 7-day free trial using Stripe and FastAPI.

---

## 1. Models
```python
from datetime import datetime
from typing import Optional
from pydantic import BaseModel

class SubscriptionStatus(str):
    TRIAL = "trial"
    ACTIVE = "active"
    NONE = "none"

class SubscriptionInfo(BaseModel):
    status: SubscriptionStatus
    trial_ends_at: Optional[datetime] = None
    plan: str = "Pro"
```

---

## 2. Endpoints

### Get Subscription Status
**GET /api/subscription/status**
Returns the user's current subscription and trial status.

**Response Example:**
```json
{
  "status": "trial",
  "trial_ends_at": "2025-07-27T12:00:00Z",
  "plan": "Pro"
}
```

### Create Stripe Checkout Session
**POST /api/subscription/create-checkout-session**
Creates a Stripe Checkout session for the user to subscribe.

**Request Body:**
```json
{
  "plan": "Pro"
}
```
**Response Example:**
```json
{
  "checkout_url": "https://checkout.stripe.com/pay/cs_test_..."
}
```

### Stripe Webhook
**POST /api/subscription/webhook**
Handles Stripe events (e.g., `checkout.session.completed`, `invoice.paid`) to update user subscription status.

---

## 3. Example FastAPI Implementation
```python
from fastapi import FastAPI, Depends, Request, HTTPException
from fastapi.responses import JSONResponse
from datetime import datetime, timedelta
import stripe

app = FastAPI()
stripe.api_key = "sk_test_..."

# Dummy user DB
users = {}

def get_current_user():
    # Replace with real authentication
    return "user@example.com"

@app.get("/api/subscription/status")
def get_status(user: str = Depends(get_current_user)):
    user_data = users.get(user)
    if not user_data:
        # Start trial on first access
        trial_ends_at = datetime.utcnow() + timedelta(days=7)
        users[user] = {"status": "trial", "trial_ends_at": trial_ends_at, "plan": "Pro"}
        return users[user]
    return user_data

@app.post("/api/subscription/create-checkout-session")
def create_checkout_session(user: str = Depends(get_current_user)):
    session = stripe.checkout.Session.create(
        payment_method_types=["card"],
        mode="subscription",
        line_items=[{
            "price": "price_12345",  # Your Stripe price ID
            "quantity": 1,
        }],
        customer_email=user,
        success_url="https://your-app.com/subscription/success",
        cancel_url="https://your-app.com/subscription/cancel",
    )
    return {"checkout_url": session.url}

@app.post("/api/subscription/webhook")
async def stripe_webhook(request: Request):
    payload = await request.body()
    sig_header = request.headers.get("stripe-signature")
    endpoint_secret = "whsec_..."  # Your Stripe webhook secret

    try:
        event = stripe.Webhook.construct_event(payload, sig_header, endpoint_secret)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

    if event["type"] == "checkout.session.completed":
        session = event["data"]["object"]
        user_email = session["customer_email"]
        users[user_email] = {"status": "active", "plan": "Pro"}
    # Handle other events as needed

    return JSONResponse({"status": "success"})
```

---

## 4. Frontend Integration
- Fetch `/api/subscription/status` to show trial/subscription state.
- POST to `/api/subscription/create-checkout-session` and redirect to `checkout_url`.
- Stripe will redirect back to your app after payment; backend updates status via webhook.

---

## 5. Notes
- Replace dummy user logic with your authentication system.
- Store subscription/trial info in your real database.
- Use your actual Stripe price ID and webhook secret.
- Secure your endpoints and webhook.
