import axios from 'axios';

export const API_BASE_URL =
  (import.meta.env.VITE_API_URL || 'https://nutrifybackend-sf3l.onrender.com').replace(/\/+$/, '');
export const TOKEN_STORAGE_KEY = 'nutrify_jwt_token';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Detect whether the target backend uses flat index.js routes (/login, /foods)
// or modular app.js routes (/api/users/login, /api/foods/food).
const useFlatRoutes = API_BASE_URL.includes('onrender.com');

async function callWithFallback(method, modularPath, flatPath, data, config = {}) {
  const primary = useFlatRoutes ? flatPath : modularPath;
  const secondary = useFlatRoutes ? modularPath : flatPath;

  try {
    return await api.request({ method, url: primary, data, ...config });
  } catch (err) {
    const status = err.response?.status;
    const body = err.response?.data;
    const isExpressCannotRoute =
      status === 404 && typeof body === 'string' && body.includes('Cannot ');

    if (isExpressCannotRoute && secondary !== primary) {
      return api.request({ method, url: secondary, data, ...config });
    }
    throw err;
  }
}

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
      return typeof data === 'string'
        ? data
        : data?.message || 'Too many requests. Please wait a few minutes and try again.';
    }
    if (status === 403) {
      return typeof data === 'string'
        ? data
        : data?.message || 'You do not have permission to perform this action.';
    }
    if (status === 401) {
      return typeof data === 'string'
        ? data
        : data?.message || 'Authentication required. Please log in again.';
    }
    if (typeof data === 'string' && data.trim()) return data;
    if (data?.message) return data.message;
  }
  if (error.code === 'ECONNABORTED') {
    return 'Request timed out. If the server is waking up from sleep, please try again in a few seconds.';
  }
  if (error.message === 'Network Error') {
    return `Unable to connect to the Nutrify API at ${API_BASE_URL}. Please check your connection or server status.`;
  }
  return error.message || fallback;
}

export async function registerUser(userData) {
  const response = await callWithFallback('post', '/api/users/register', '/register', userData);
  return response.data;
}

export async function loginUser(credentials) {
  const response = await callWithFallback('post', '/api/users/login', '/login', credentials);
  return response.data;
}

export async function getAllFoods() {
  const response = await callWithFallback('get', '/api/foods/food', '/foods');
  return Array.isArray(response.data) ? response.data : [];
}

export async function searchFoodsByName(name) {
  const trimmed = (name || '').trim();
  if (!trimmed) {
    return getAllFoods();
  }
  const encoded = encodeURIComponent(trimmed);
  try {
    const response = await callWithFallback(
      'get',
      `/api/foods/foods/${encoded}`,
      `/foods/${encoded}`
    );
    return Array.isArray(response.data) ? response.data : [];
  } catch (error) {
    if (error.response?.status === 404) {
      return [];
    }
    throw error;
  }
}

export async function addFoodToTrack({ userId, foodId, quantity }) {
  const response = await callWithFallback(
    'post',
    '/api/tracks/addfoodTrack',
    '/addfoodTrack',
    {
      userId,
      foodId,
      quantity: Number(quantity),
    }
  );
  return response.data;
}

export async function getUserTracks(userId) {
  const response = await callWithFallback(
    'get',
    `/api/tracks/mytrack/${userId}`,
    `/mytrack/${userId}`
  );
  return Array.isArray(response.data) ? response.data : [];
}

export async function getUserTracksByDate(userId, dateStr) {
  const response = await callWithFallback(
    'get',
    `/api/tracks/mytrack/${userId}/${dateStr}`,
    `/mytrack/${userId}/${dateStr}`
  );
  return Array.isArray(response.data) ? response.data : [];
}

export async function addNewFood(foodPayload) {
  const response = await callWithFallback(
    'post',
    '/api/foods/addNewfood',
    '/addfood',
    foodPayload
  );
  return response.data;
}

export default api;
