import axios, { InternalAxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';

// La URL base se toma de VITE_API_BASE_URL si existe; si no, cae al backend local.
// El backend expone los endpoints sin prefijo de versión (p. ej. /auth/login, /pacientes/).
const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const authApi = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// INTERCEPTOR DE REQUEST: adjunta el token Bearer en cada petición
authApi.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

// INTERCEPTOR DE RESPONSE: si el token venció (401), limpia y redirige al login
authApi.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      // Evita bucle si ya estamos en la pantalla de login
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default authApi;
