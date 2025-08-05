# Frontend Changes Required for Monthly/Yearly Subscription Plans

## 📋 Overview
The backend now supports both monthly and yearly subscription plans, but the frontend is still built for a single-plan system. Here are the required changes to implement the new dual-plan functionality.

---

## 🔄 Required Changes

### 1. **Update API Types & Interfaces**

**File: `src/features/subscription/api/subscription.ts`**

#### Current Interface:
```typescript
interface SubscriptionStatus {
  status: "trial" | "active" | "inactive" | "none";
  plan: "pro" | "free";
  trial_ends_at?: string;
}
```

#### New Interface:
```typescript
interface SubscriptionStatus {
  status: "trial" | "active" | "inactive" | "none";
  plan: "Pro";  // Keep as "Pro" for consistency
  plan_type?: "monthly" | "yearly";  // NEW: Track billing interval
  trial_ends_at?: string;
}

interface PlanOption {
  id: string;
  name: string;
  type: "monthly" | "yearly";
  price_id: string;
  interval: string;
  discount?: string;
  features: string[];
}

interface AvailablePlans {
  plans: PlanOption[];
}

interface CheckoutRequest {
  plan_type: "monthly" | "yearly";  // NEW: Required for checkout
}
```

#### Updated API Functions:
```typescript
// NEW: Fetch available plans
export async function getAvailablePlans(): Promise<AvailablePlans> {
  const res = await axios.get(`${API_BASE_URL}/subscription/plans`);
  return res.data;
}

// MODIFIED: Checkout now requires plan selection
export async function createCheckoutSession(planType: "monthly" | "yearly") {
  const res = await axios.post(`${API_BASE_URL}/subscription/create-checkout-session`, {
    plan_type: planType
  }, {
    headers: { Authorization: `Bearer ${getAuthToken()}` }
  });
  return res.data;
}
```

---

### 2. **Create New Pricing Page Component**

**New File: `src/features/subscription/PricingPage.tsx`**

```tsx
import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { getAvailablePlans } from './api/subscription';
import { startStripeCheckout } from './api/startStripeCheckout';

export function PricingPage() {
  const { data: plans, isLoading } = useQuery({
    queryKey: ['available-plans'],
    queryFn: getAvailablePlans,
  });

  const handlePlanSelect = async (planType: "monthly" | "yearly") => {
    await startStripeCheckout(planType);
  };

  if (isLoading) return <div>Loading plans...</div>;

  return (
    <div className="pricing-container">
      <h2>Choose Your Plan</h2>
      <div className="plans-grid">
        {plans?.plans.map((plan) => (
          <div key={plan.id} className="plan-card">
            <h3>{plan.name}</h3>
            <p>Billed {plan.interval}ly</p>
            {plan.discount && <span className="discount">{plan.discount}</span>}
            
            <ul>
              {plan.features.map((feature, index) => (
                <li key={index}>{feature}</li>
              ))}
            </ul>
            
            <button 
              onClick={() => handlePlanSelect(plan.type as "monthly" | "yearly")}
              className="select-plan-btn"
            >
              Select {plan.name}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
```

---

### 3. **Update SubscriptionBanner Component**

**File: `src/features/subscription/SubscriptionBanner.tsx`**

#### Changes Needed:

```tsx
// BEFORE: Single subscribe button
<button onClick={startStripeCheckout}>
  Subscribe to Pro
</button>

// AFTER: Plan selection or redirect to pricing page
import { useNavigate } from 'react-router-dom';

function SubscriptionBanner() {
  const navigate = useNavigate();
  
  const handleUpgrade = () => {
    navigate('/pricing');  // Redirect to pricing page
  };

  // OR implement inline plan selection:
  const [selectedPlan, setSelectedPlan] = useState<"monthly" | "yearly">("monthly");

  return (
    <div className="subscription-banner">
      {/* Trial info */}
      <div className="plan-toggle">
        <button 
          className={selectedPlan === "monthly" ? "active" : ""}
          onClick={() => setSelectedPlan("monthly")}
        >
          Monthly
        </button>
        <button 
          className={selectedPlan === "yearly" ? "active" : ""}
          onClick={() => setSelectedPlan("yearly")}
        >
          Yearly (Save 20%)
        </button>
      </div>
      <button onClick={() => startStripeCheckout(selectedPlan)}>
        Subscribe to Pro {selectedPlan === "yearly" ? "Yearly" : "Monthly"}
      </button>
    </div>
  );
}
```

---

### 4. **Update Checkout Function**

**File: `src/features/subscription/api/startStripeCheckout.ts`**

#### Current Implementation:
```typescript
export async function startStripeCheckout() {
  const session = await createCheckoutSession();
  window.location.href = session.checkout_url;
}
```

#### Updated Implementation:
```typescript
export async function startStripeCheckout(planType: "monthly" | "yearly" = "monthly") {
  try {
    const session = await createCheckoutSession(planType);
    window.location.href = session.checkout_url;
  } catch (error) {
    console.error('Failed to start checkout:', error);
    // Add user-friendly error handling
    alert('Failed to start checkout. Please try again.');
  }
}
```

---

### 5. **Add New Route for Pricing Page**

**File: `src/app/router.tsx`**

```tsx
// Add to your route configuration
{
  path: "/pricing",
  element: <PricingPage />,
},
```

---

### 6. **Update Subscription Status Display**

**File: `src/features/subscription/SubscriptionResultPages.tsx`**

#### Enhanced Success Page:
```tsx
function SubscriptionSuccess() {
  const { data: subscription, refetch } = useQuery({
    queryKey: ["subscription-status"],
    queryFn: getSubscriptionStatus,
  });

  useEffect(() => {
    // Refetch status after successful payment
    refetch();
  }, [refetch]);

  return (
    <div className="success-page">
      <h1>🎉 Subscription Successful!</h1>
      {subscription && (
        <div className="subscription-details">
          <p>Plan: {subscription.plan}</p>
          <p>Billing: {subscription.plan_type} billing</p>
          <p>Status: {subscription.status}</p>
        </div>
      )}
      <button onClick={() => navigate('/dashboard')}>
        Start Using JourneyAI
      </button>
    </div>
  );
}
```

---

### 7. **Update User Settings/Account Page**

**New Section for Account Management:**

```tsx
function AccountSubscription() {
  const { data: subscription } = useQuery({
    queryKey: ["subscription-status"],
    queryFn: getSubscriptionStatus,
  });

  if (subscription?.status === "active") {
    return (
      <div className="current-subscription">
        <h3>Current Subscription</h3>
        <p>Plan: {subscription.plan}</p>
        <p>Billing: {subscription.plan_type} billing</p>
        
        {/* Option to change plans */}
        <button onClick={() => navigate('/pricing')}>
          Change Plan
        </button>
        
        {/* Future: Customer portal link */}
        <button onClick={openCustomerPortal}>
          Manage Billing
        </button>
      </div>
    );
  }

  return (
    <div className="no-subscription">
      <button onClick={() => navigate('/pricing')}>
        Subscribe to Pro
      </button>
    </div>
  );
}
```

---

### 8. **Update Environment Variables**

**File: `.env` or `.env.local`**

```bash
# No changes needed - backend URLs remain the same
VITE_BASE_URL=http://localhost:8000/api/v1
VITE_SUBSCRIPTION_SUCCESS_URL=http://localhost:5173/subscription/success
VITE_SUBSCRIPTION_CANCEL_URL=http://localhost:5173/subscription/cancel

# Optional: Add pricing display configuration
VITE_SHOW_YEARLY_DISCOUNT=true
VITE_YEARLY_DISCOUNT_PERCENT=20
```

---

## 📱 **Implementation Priority**

### Phase 1 (Critical - Required for Backend Compatibility)
1. ✅ Update API types and interfaces
2. ✅ Modify `createCheckoutSession` to accept plan type
3. ✅ Update `startStripeCheckout` function
4. ✅ Add plan_type parameter handling

### Phase 2 (Core Features)
1. 🔄 Create `PricingPage` component
2. 🔄 Add `/pricing` route
3. 🔄 Update `SubscriptionBanner` with plan selection
4. 🔄 Enhance success page to show plan details

### Phase 3 (Enhanced UX)
1. 🔄 Add account/settings subscription management
2. 🔄 Implement plan switching functionality
3. 🔄 Add loading states and error handling
4. 🔄 Customer portal integration (future)

---

## 🧪 **Testing Checklist**

### Functionality Tests
- [ ] Monthly plan checkout flow works
- [ ] Yearly plan checkout flow works
- [ ] Plan selection UI functions correctly
- [ ] Success page shows correct plan information
- [ ] Trial users can access pricing page
- [ ] Active subscribers can view current plan

### Edge Cases
- [ ] Network failure during plan selection
- [ ] Invalid plan type handling
- [ ] Authentication expiry during checkout
- [ ] Back button behavior on pricing page

### Cross-browser Testing
- [ ] Chrome/Edge checkout flow
- [ ] Safari payment processing
- [ ] Mobile responsiveness
- [ ] Keyboard navigation

---

## 🚨 **Breaking Changes Notice**

### API Compatibility
The backend API has been updated to support plan selection. The frontend MUST pass a `plan_type` parameter to the checkout endpoint, or requests will fail.

### Minimum Required Changes
If you need a quick fix without building the full pricing page:

1. **Update checkout function** to default to monthly:
```typescript
// Quick fix: always use monthly as default
export async function startStripeCheckout() {
  const session = await createCheckoutSession("monthly");
  window.location.href = session.checkout_url;
}
```

2. **Update API call** to include plan_type:
```typescript
// Minimum required change
export async function createCheckoutSession() {
  const res = await axios.post(`${API_BASE_URL}/subscription/create-checkout-session`, {
    plan_type: "monthly"  // Add this line
  }, {
    headers: { Authorization: `Bearer ${getAuthToken()}` }
  });
  return res.data;
}
```

This will keep the existing functionality working while you implement the full plan selection features.

---

## 📞 **Support**

After implementing these changes, test the complete flow:
1. View pricing options
2. Select a plan
3. Complete checkout
4. Verify success page
5. Check subscription status

For questions about the new backend API or implementation details, contact the backend team.
