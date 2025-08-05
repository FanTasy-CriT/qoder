# JourneyAI Stripe Integration - Complete Overview

## Table of Contents
1. [Current Architecture](#current-architecture)
2. [Subscription Flow](#subscription-flow)
3. [Frontend Implementation](#frontend-implementation)
4. [API Endpoints](#api-endpoints)
5. [Components Breakdown](#components-breakdown)
6. [Environment Variables](#environment-variables)
7. [User Journey](#user-journey)
8. [Code Examples](#code-examples)
9. [Current Limitations](#current-limitations)
10. [Recommendations](#recommendations)

---

## Current Architecture

### Subscription Model
- **Single-plan subscription system** with 7-day free trial
- **Backend-driven approach**: All Stripe logic handled server-side
- **Redirect-based checkout**: No embedded Stripe components
- **Webhook integration**: Automatic subscription status updates

### Tech Stack
- **Frontend**: React + TypeScript + Vite
- **State Management**: TanStack Query for API state
- **Styling**: Tailwind CSS + Radix UI components
- **Routing**: React Router v7
- **HTTP Client**: Axios

---

## Subscription Flow

```mermaid
graph TD
    A[User Starts Trial] --> B[7-Day Trial Period]
    B --> C{Trial Expired?}
    C -->|No| D[Show Trial Banner]
    C -->|Yes| E[Block Access Modal]
    D --> F[Click Subscribe]
    E --> F
    F --> G[Create Checkout Session]
    G --> H[Redirect to Stripe]
    H --> I{Payment Success?}
    I -->|Yes| J[Success Page]
    I -->|No| K[Cancel Page]
    J --> L[Update Status via Webhook]
    K --> M[Return to App]
```

---

## Frontend Implementation

### File Structure
```
src/
├── features/subscription/
│   ├── api/
│   │   ├── subscription.ts           # Main API functions
│   │   └── startStripeCheckout.ts    # Checkout initiation
│   ├── SubscriptionBanner.tsx        # Trial/upgrade prompts
│   ├── SubscriptionResultPages.tsx   # Success/cancel pages
│   └── mock-subscription.ts          # Development mocks
├── pages/
│   ├── subscription-success.tsx      # Simple success page
│   └── subscription-cancel.tsx       # Simple cancel page
└── app/
    └── router.tsx                     # Route configuration
```

### Subscription States
- `active` - Full access, no prompts
- `trial` - Shows remaining days + upgrade button
- `inactive`/`none` - Blocks access with modal
- `unauthenticated` - Redirects to login

---

## API Endpoints

### GET /subscription/status
**Purpose**: Fetch current subscription information
**Response**:
```json
{
  "status": "trial|active|inactive|none",
  "plan": "pro|free",
  "trial_ends_at": "2025-08-12T10:30:00Z"
}
```

### POST /subscription/create-checkout-session
**Purpose**: Create Stripe checkout session
**Headers**: `Authorization: Bearer <token>`
**Response**:
```json
{
  "checkout_url": "https://checkout.stripe.com/pay/cs_test_..."
}
```

---

## Components Breakdown

### 1. SubscriptionBanner.tsx
**Responsibility**: Shows subscription status and upgrade prompts

**Behavior by Status**:
- `active`: Returns null (no banner)
- `trial`: Shows days remaining + "Subscribe to Pro" button
- `inactive/none`: Shows blocking modal with subscription required message

**Key Features**:
- Automatic day calculation from `trial_ends_at`
- Direct integration with checkout flow
- Non-intrusive for active subscribers

### 2. SubscriptionResultPages.tsx
**Components**: `SubscriptionSuccess` and `SubscriptionCancel`

**SubscriptionSuccess**:
- Refetches subscription status on load
- Displays updated plan and status
- Provides navigation back to app

**SubscriptionCancel**:
- Simple cancellation message
- Option to return to app and retry

### 3. API Functions

#### subscription.ts
```typescript
// Get subscription status with error handling
export async function getSubscriptionStatus()

// Create checkout session with authentication
export async function createCheckoutSession()
```

#### startStripeCheckout.ts
```typescript
// One-click checkout initiation
export async function startStripeCheckout()
```

---

## Environment Variables

### Required Variables
```bash
# Stripe Configuration
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_XXXXXXXXXXXXXXXXXXXXXXXX

# API Configuration
VITE_BASE_URL=http://localhost:8000/api/v1
VITE_WS_URL=ws://localhost:8000/api/v1

# Redirect URLs
VITE_SUBSCRIPTION_SUCCESS_URL=http://localhost:5173/subscription/success
VITE_SUBSCRIPTION_CANCEL_URL=http://localhost:5173/subscription/cancel
```

### Usage Notes
- `VITE_STRIPE_PUBLISHABLE_KEY` is configured but not currently used in code
- Success/cancel URLs are used by backend for Stripe checkout session creation
- Base URL is used for all API calls

---

## User Journey

### New User Flow
1. **Registration/Login** → Automatic trial activation
2. **Trial Period** → Use app with trial banner
3. **Trial Expiry** → Access blocked, forced upgrade
4. **Subscription** → Full access restored

### Existing User Flow
1. **Login** → Check subscription status
2. **Active Subscription** → Normal app usage
3. **Expired/Cancelled** → Access blocked, re-subscription required

### Checkout Process
1. User clicks "Subscribe to Pro"
2. Frontend calls `/subscription/create-checkout-session`
3. Backend creates Stripe session with trial period
4. User redirected to Stripe checkout
5. Payment processed by Stripe
6. User redirected to success/cancel page
7. Webhook updates subscription status
8. User can access full features

---

## Code Examples

### Using Subscription Status
```tsx
import { useQuery } from "@tanstack/react-query";
import { getSubscriptionStatus } from "@/features/subscription/api/subscription";

function MyComponent() {
  const { data, isLoading } = useQuery({
    queryKey: ["subscription-status"],
    queryFn: getSubscriptionStatus,
  });

  if (data?.status === "active") {
    return <FullFeatures />;
  }

  return <UpgradePrompt />;
}
```

### Initiating Checkout
```tsx
import { startStripeCheckout } from "@/features/subscription/api/startStripeCheckout";

function UpgradeButton() {
  return (
    <button onClick={startStripeCheckout}>
      Subscribe to Pro
    </button>
  );
}
```

### Route Configuration
```tsx
// In router.tsx
{
  path: "/subscription/success",
  element: <SubscriptionSuccess />,
},
{
  path: "/subscription/cancel",
  element: <SubscriptionCancel />,
}
```

---

## Current Limitations

### 1. No Stripe.js Integration
- **Issue**: No direct Stripe components or payment methods management
- **Impact**: Cannot show billing portal, payment methods, or invoices
- **Workaround**: All payment handling done via redirect

### 2. Missing Dependencies
- **Issue**: No `@stripe/stripe-js` package installed
- **Impact**: Cannot use Stripe Elements or advanced features
- **Status**: VITE_STRIPE_PUBLISHABLE_KEY configured but unused

### 3. Simplified Error Handling
- **Issue**: Basic error handling for API failures
- **Impact**: Limited user feedback on payment issues
- **Current**: Generic error messages

### 4. No Billing Management
- **Issue**: No customer portal integration
- **Impact**: Users cannot update payment methods or view invoices
- **Workaround**: Manual customer service

### 5. Hard-coded Plan
- **Issue**: Single "Pro" plan assumption
- **Impact**: Cannot support multiple pricing tiers
- **Status**: Backend may support this, frontend does not

---

## Recommendations

### Immediate Improvements

#### 1. Add Stripe.js Integration
```bash
npm install @stripe/stripe-js
```

#### 2. Enhanced Error Handling
```typescript
// Better error handling with user-friendly messages
export async function createCheckoutSession() {
  try {
    const res = await axios.post(/* ... */);
    return { success: true, data: res.data };
  } catch (error) {
    if (error.response?.status === 429) {
      return { success: false, error: "Too many requests. Please try again later." };
    }
    return { success: false, error: "Failed to create checkout session." };
  }
}
```

#### 3. Customer Portal Integration
```typescript
// Add customer portal for billing management
export async function createPortalSession() {
  const res = await axios.post(`${API_BASE_URL}/subscription/create-portal-session`);
  return res.data;
}
```

### Future Enhancements

#### 1. Multiple Plan Support
- Extend API to support plan selection
- Add pricing page component
- Dynamic plan configuration

#### 2. Usage-based Billing
- Implement metered billing for API calls
- Usage tracking and display
- Overage handling

#### 3. Team/Organization Plans
- Multi-user subscriptions
- Seat management
- Billing admin features

#### 4. Advanced Analytics
- Subscription metrics dashboard
- Churn analysis
- Revenue tracking

---

## Testing Considerations

### Development Testing
- Use Stripe test keys for development
- Test webhook endpoints with Stripe CLI
- Verify success/cancel page redirects

### User Acceptance Testing
- Complete subscription flow end-to-end
- Trial expiry behavior
- Payment failure scenarios
- Subscription cancellation flow

### Edge Cases
- Network failures during checkout
- Webhook delivery failures
- Concurrent subscription attempts
- Browser back button during checkout

---

## Security Notes

### Authentication
- All subscription APIs require Bearer token
- Token stored in localStorage (consider secure alternatives)
- Automatic logout on authentication errors

### Data Protection
- No sensitive payment data stored in frontend
- All payment processing handled by Stripe
- Environment variables for sensitive configuration

### Best Practices
- Use HTTPS in production
- Validate subscription status server-side
- Implement proper CORS policies
- Regular security audits

---

## Monitoring and Debugging

### Key Metrics to Track
- Subscription conversion rates
- Trial-to-paid conversion
- Checkout abandonment
- Payment failure rates

### Debugging Tools
- TanStack Query DevTools for API state
- Browser network tab for API calls
- Stripe Dashboard for payment tracking
- Backend logs for webhook processing

### Common Issues
1. **Checkout Session Expired**: Sessions expire after 24 hours
2. **Webhook Delays**: Status updates may take a few seconds
3. **Authentication Errors**: Token expiry during checkout flow
4. **Network Timeouts**: Long checkout session creation times

---

## Conclusion

The current Stripe integration provides a solid foundation for subscription management with:
- ✅ Working subscription flow
- ✅ Trial period management
- ✅ Success/cancel handling
- ✅ Automatic status updates
- ✅ Clean user experience

Areas for improvement:
- 🔄 Enhanced Stripe.js integration
- 🔄 Better error handling
- 🔄 Customer portal features
- 🔄 Multiple plan support

The system prioritizes simplicity and reliability over advanced features, making it suitable for MVP and early-stage product development.
