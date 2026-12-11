import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
export const TOKEN_STORAGE_KEY = 'nutrify_jwt_token';

// const api = axios.create({
//   baseURL: API_BASE_URL,
//   timeout: 12000,
//   headers: {
//     'Content-Type': 'application/json',
//   },
// });

// import axios from "axios";

const api = axios.create({
    baseURL: "https://nutrify-frontend-krs3.onrender.com/"
});



api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const data = error.response?.data;

    // Distinguish token expiration/missing token (401 from middleware) vs admin role denial (401 plain text from adminMiddleware)
    if (status === 401) {
      const msg = typeof data === 'string' ? data : data?.message || '';
      if (msg === 'Invalid Token' || msg === 'Unauthorized User') {
        window.dispatchEvent(new CustomEvent('nutrify:unauthorized', { detail: { message: msg } }));
      }
    }

    return Promise.reject(error);
  }
);

export function extractErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;
  if (error.response) {
    const { status, data } = error.response;
    if (status === 429) {
      return typeof data === 'string' ? data : data?.message || 'Too many requests. Please wait a few minutes and try again.';
    }
    if (status === 403) {
      return typeof data === 'string' ? data : data?.message || 'You do not have permission to perform this action.';
    }
    if (status === 401) {
      return typeof data === 'string' ? data : data?.message || 'Authentication required. Please log in again.';
    }
    if (typeof data === 'string' && data.trim()) return data;
    if (data?.message) return data.message;
  }
  if (error.code === 'ECONNABORTED') {
    return 'Request timed out. Please verify the backend server and MongoDB are running.';
  }
  if (error.message === 'Network Error') {
    return `Unable to connect to the Nutrify API at ${API_BASE_URL}. Please check that the backend server is running.`;
  }
  return error.message || fallback;
}

export async function registerUser(userData) {
  const response = await api.post("/api/users/register", userData);
  return response.data;
}

export async function loginUser(credentials) {
  const response = await api.post("/api/users/login", credentials);
  return response.data;
}

export async function getAllFoods() {
  const response = await api.get('/api/foods/food');
  return Array.isArray(response.data) ? response.data : [];
}

export async function searchFoodsByName(name) {
  const trimmed = (name || '').trim();
  if (!trimmed) {
    return getAllFoods();
  }
  try {
    const response = await api.get(`/api/foods/foods/${encodeURIComponent(trimmed)}`);
    return Array.isArray(response.data) ? response.data : [];
  } catch (error) {
    if (error.response?.status === 404) {
      return [];
    }
    throw error;
  }
}

export async function addFoodToTrack({ userId, foodId, quantity }) {
  const response = await api.post('/api/tracks/addfoodTrack', {
    userId,
    foodId,
    quantity: Number(quantity),
  });
  return response.data;
}

export async function getUserTracks(userId) {
  const response = await api.get(`/api/tracks/mytrack/${userId}`);
  return Array.isArray(response.data) ? response.data : [];
}

export async function getUserTracksByDate(userId, dateStr) {
  const response = await api.get(`/api/tracks/mytrack/${userId}/${dateStr}`);
  return Array.isArray(response.data) ? response.data : [];
}

export async function addNewFood(foodPayload) {
  const response = await api.post('/api/foods/addNewfood', foodPayload);
  return response.data;
}

export default api;
