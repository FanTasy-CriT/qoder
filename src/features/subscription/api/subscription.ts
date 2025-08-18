import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_BASE_URL;

// Type definitions for new subscription system
export interface SubscriptionStatus {
  status: "trial" | "active" | "inactive" | "none" | "unauthenticated";
  plan?: "Pro" | "free";
  plan_type?: "monthly" | "yearly";
  trial_ends_at?: string;
}

export interface PlanOption {
  id: string;
  name: string;
  type: "monthly" | "yearly";
  price_id: string;
  interval: string;
  discount?: string;
  features: string[];
}

export interface AvailablePlans {
  plans: PlanOption[];
}

export interface CheckoutRequest {
  plan_type: "monthly" | "yearly";
}

export function getAuthHeaders() {
  const token = localStorage.getItem('journey_ai_access_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function getSubscriptionStatus(): Promise<SubscriptionStatus> {
  try {
    const res = await axios.get(
      `${API_BASE_URL}/subscription/status`,
      {
        headers: getAuthHeaders(),
      }
    );

    return res.data;
  } catch (err: any) {
    if (err.response && err.response.status === 401) {
      return { status: 'unauthenticated' };
    }
    throw err;
  }
}

// NEW: Fetch available plans
export async function getAvailablePlans(): Promise<AvailablePlans> {
  try {
    const res = await axios.get(
      `${API_BASE_URL}/subscription/plans`,
      {
        headers: getAuthHeaders(),
      }
    );
    return res.data;
  } catch (err: any) {
    if (err.response && err.response.status === 401) {
      throw new Error('Authentication required');
    }
    throw err;
  }
}

// MODIFIED: Checkout now requires plan selection
export async function createCheckoutSession(planType: "monthly" | "yearly") {
  try {
    const res = await axios.post(
      `${API_BASE_URL}/subscription/create-checkout-session`,
      {
        plan_type: planType
      },
      {
        headers: getAuthHeaders(),
      }
    );
    return res.data;
  } catch (err: any) {
    if (err.response && err.response.status === 401) {
      return { error: 'unauthenticated' };
    }
    throw err;
  }
}
