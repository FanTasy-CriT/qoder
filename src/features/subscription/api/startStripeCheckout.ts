import { createCheckoutSession } from "./subscription";

const API_BASE_URL = import.meta.env.VITE_BASE_URL;

export async function startStripeCheckout(planType: "monthly" | "yearly" = "monthly") {
  // Get the access token from localStorage (or useAuth if in a React component)
  const token = localStorage.getItem("journey_ai_access_token");
  if (!API_BASE_URL) {
    throw new Error("VITE_API_BASE_URL is not set.");
  }
  if (!token) {
    throw new Error("No access token found. Please log in.");
  }
  
  try {
    console.log(`Starting checkout for ${planType} plan`);
    const session = await createCheckoutSession(planType);
    if (session.error) {
      throw new Error(session.error);
    }
    window.location.href = session.checkout_url;
  } catch (error) {
    console.error('Failed to start checkout:', error);
    // Add user-friendly error handling
    throw new Error('Failed to start checkout. Please try again.');
  }
}
