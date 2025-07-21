import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_BASE_URL;

function getAuthHeaders() {
  const token = localStorage.getItem('journey_ai_access_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function getSubscriptionStatus() {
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

export async function createCheckoutSession() {
  try {
    const res = await axios.post(
      `${API_BASE_URL}/subscription/create-checkout-session`,
      {},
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
