import axios from 'axios';
import { getAuthHeaders } from './subscription';

export async function cancelSubscription() {
  const API_BASE_URL = import.meta.env.VITE_BASE_URL;
  try {
    const res = await axios.post(
      `${API_BASE_URL}/subscription/cancel`,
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
