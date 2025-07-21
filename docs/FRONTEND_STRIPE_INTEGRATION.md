# Frontend Integration Guide for Stripe Subscriptions

This guide explains what needs to be added to your frontend to work with the backend Stripe subscription system.

---

## 1. Environment Variables

Ensure your frontend has the following environment variables (or config):
- `VITE_STRIPE_PUBLISHABLE_KEY` (from your Stripe dashboard)
- `API_BASE_URL` (e.g., `http://localhost:8000/api/v1`)
- `SUBSCRIPTION_SUCCESS_URL` (e.g., `https://localhost:5173/subscription/success`)
- `SUBSCRIPTION_CANCEL_URL` (e.g., `https://localhost:5173/subscription/cancel`)

---

## 2. Subscription Flow

### a. Show Subscription Status
- Fetch `GET /api/v1/subscription/status` to display the user's current plan, trial, or active status.

### b. Start Checkout
- When the user clicks "Subscribe":
  1. POST to `/api/v1/subscription/create-checkout-session`.
  2. Get the `checkout_url` from the response.
  3. Redirect the user to this URL (Stripe Checkout page).

### c. Handle Success and Cancel
- After payment, Stripe will redirect the user to the URLs you provided:
  - `STRIPE_SUCCESS_URL` → Show a success message and update the UI to reflect the new subscription status.
  - `STRIPE_CANCEL_URL` → Show a cancellation or "try again" message.
- You must create these routes/pages in your frontend (e.g., `/subscription/success` and `/subscription/cancel`).

---

## 3. Example React (Vite) Routing

```jsx
<Route path="/subscription/success" element={<SubscriptionSuccess />} />
<Route path="/subscription/cancel" element={<SubscriptionCancel />} />
```

- `SubscriptionSuccess` should fetch `/api/v1/subscription/status` and show the updated plan.
- `SubscriptionCancel` should show a message and allow the user to retry.

---

## 4. Stripe.js Usage
- Use Stripe.js and your publishable key to display payment UI if you want to show billing info or invoices.
- For simple subscriptions, redirecting to the `checkout_url` is enough.

---

## 5. Webhook Handling
- The backend will update the user's subscription status via Stripe webhooks. The frontend only needs to fetch `/api/v1/subscription/status` to get the latest info.

---

## 6. Summary Checklist
- [ ] Add success and cancel routes/pages to your frontend.
- [ ] Use the backend endpoints for status and checkout session.
- [ ] Set the correct URLs in your Stripe dashboard and `.env` files.
- [ ] Use your Stripe publishable key for any Stripe.js UI.

---

This will ensure your frontend and backend work together for Stripe-powered subscriptions.
