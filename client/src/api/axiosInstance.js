import axios from 'axios';

// API URL'ini .env'den alıyoruz, Nginx proxy (/api) üzerinden çalışacak
const API_URL = import.meta.env.VITE_API_URL || '/api';

export const axiosInstance = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request: Her isteğe Authorization header'ı ekle
axiosInstance.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response: 401 (Unauthorized) hatasında kullanıcıyı login'e yönlendir
axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            localStorage.removeItem('token');
            window.location.href = '/login'; 
        }
        return Promise.reject(error);
    }
);

export default axiosInstance;