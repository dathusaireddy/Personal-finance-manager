import axios from 'axios';

// Create instance of Axios
const api = axios.create({
  baseURL: '', // Handled by proxy in Vite config for development
});

// Request interceptor to automatically attach authorization header
api.interceptors.request.use(
  (config) => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user && user.token) {
      config.headers.Authorization = `Bearer ${user.token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
