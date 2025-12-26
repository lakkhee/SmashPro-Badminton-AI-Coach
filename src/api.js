import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { Platform } from 'react-native';

// ----------------- API URL -----------------
const API_URL = __DEV__ 
  ? Platform.OS === 'android'
    ? 'http://192.168.8.228:8000'  // Your PC's LAN IP
    : 'http://localhost:8000'      // iOS simulator
  : 'https://your-production-server.com';

export { API_URL };




// ----------------- ApiError Class -----------------
export class ApiError extends Error {
  constructor(message, status, details, isNetworkError = false) {
    super(message);
    this.status = status;
    this.details = details;
    this.isNetworkError = isNetworkError;
    this.name = 'ApiError';
  }
}

// ----------------- Authenticated Axios -----------------
const authAxios = async () => {
  const token = await AsyncStorage.getItem('token');
  return axios.create({
    baseURL: API_URL,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    timeout: 30000,
  });
};

// ----------------- Enhanced Request with Retry -----------------
const enhancedRequest = async (requestFn, maxRetries = 2, retryDelay = 1000) => {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await requestFn();
    } catch (error) {
      // Don't retry client errors
      if (error.response?.status >= 400 && error.response?.status < 500) throw error;

      // Last attempt or network timeout
      if (attempt === maxRetries || error.code === 'ECONNABORTED' || error.message.includes('Network')) {
        throw error;
      }

      // Wait and retry
      await new Promise(resolve => setTimeout(resolve, retryDelay * (attempt + 1)));
      console.log(`Retrying request... attempt ${attempt + 1}`);
    }
  }
};

export const signin = async (email, password) => {
  try {
    const response = await enhancedRequest(() =>
      axios.post(`${API_URL}/auth/signin`, { email, password }, { timeout: 10000 })
    );
    return response.data;
  } catch (error) {
    console.error('Signin error:', error);
    throw new ApiError(
      'Login failed',
      error.response?.status,
      error.response?.data?.detail || error.message, // FastAPI sends 'detail' key
      error.code === 'ECONNABORTED' || error.message.includes('Network')
    );
  }
};


// ----------------- Get Session History -----------------
export const getSessions = async () => {
  const userData = await AsyncStorage.getItem('user');
  const user = userData ? JSON.parse(userData) : null;
  const userId = user?._id || user?.id;

  if (!userId) throw new Error('Missing user ID');

  const api = await authAxios();
  const response = await enhancedRequest(() =>
    api.get(`/auth/history`, { params: { user_id: userId } })
  );

  return response.data.sessions || [];
};

// ----------------- Get Single Session By ID -----------------
export const getSessionById = async (sessionId) => {
  try {
    console.log('getSessionById called with:', sessionId);
    const api = await authAxios();
    
    // Route is under /auth prefix
    const response = await enhancedRequest(() =>
      api.get(`/auth/session/${sessionId}`, { timeout: 10000 })
    );
    
    console.log('Session response:', response.data);
    return response.data;
  } catch (error) {
    console.error('Get session error:', error);
    console.error('Error details:', error.response?.data);
    throw new ApiError(
      'Failed to load session analysis',
      error.response?.status,
      error.response?.data?.detail || error.message
    );
  }
};


export const createSession = async (session) => {
  try {
    const api = await authAxios();
    const response = await enhancedRequest(() => api.post('/api/sessions', session, { timeout: 10000 }));
    return response.data;
  } catch (error) {
    console.error('Create session error:', error);
    throw new ApiError(
      'Failed to create session',
      error.response?.status,
      error.response?.data?.error || error.message,
      error.code === 'ECONNABORTED' || error.message.includes('Network')
    );
  }
};


// ----------------- Video Analysis -----------------
export const analyzeVideo = async (formData, onProgress = null) => {
  try {
    const api = await authAxios();
    const config = {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 120000,
      onUploadProgress: onProgress || (evt => {
        const percent = Math.round((evt.loaded * 100) / evt.total);
        console.log(`Upload progress: ${percent}%`);
      }),
    };
    const response = await enhancedRequest(() => api.post('/api/analyze', formData, config));
    return response.data;
  } catch (error) {
    console.error('Analyze video error:', error);
    let msg = 'Failed to analyze video';
    if (error.code === 'ECONNABORTED') msg = 'Request timeout. Try a smaller video.';
    else if (error.message.includes('Network')) msg = 'Network error. Check your connection.';
    throw new ApiError(msg, error.response?.status, error.response?.data?.error || error.message);
  }
};

// ----------------- Get User Profile -----------------
export const getProfile = async () => {
  try {
    const api = await authAxios();
    const response = await enhancedRequest(() =>
      api.get('/auth/profile')
    );
    return response.data.user;
  } catch (error) {
    console.error('Get profile error:', error);
    throw new ApiError(
      'Failed to load profile',
      error.response?.status,
      error.response?.data?.detail || error.message
    );
  }
};

// ----------------- Update User Profile -----------------
export const updateProfile = async (profileData) => {
  try {
    const api = await authAxios();
    const response = await enhancedRequest(() =>
      api.put('/auth/profile', profileData)
    );
    
    // Update local storage with new user data
    if (response.data.user) {
      await AsyncStorage.setItem('user', JSON.stringify(response.data.user));
    }
    
    return response.data;
  } catch (error) {
    console.error('Update profile error:', error);
    throw new ApiError(
      'Failed to update profile',
      error.response?.status,
      error.response?.data?.detail || error.message
    );
  }
};