import axios from 'axios';
import { useAuth } from '@/hooks/use-auth';

const API_BASE_URL = import.meta.env.VITE_BASE_URL;

export async function startStripeCheckout() {
  // Get the access token from localStorage (or useAuth if in a React component)
  const token = localStorage.getItem('journey_ai_access_token');
  if (!API_BASE_URL) {
    throw new Error('VITE_API_BASE_URL is not set.');
  }
  if (!token) {
    throw new Error('No access token found. Please log in.');
  }
  const { checkout_url } = await axios
    .post(
      `${API_BASE_URL}/subscription/create-checkout-session`,
      {},
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    )
    .then(res => res.data);
  window.location.href = checkout_url;
}
