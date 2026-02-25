import axios from 'axios';

// Backend URL yapılandırması
const API_URL = import.meta.env.VITE_API_URL || '/api';

export const axiosInstance = axios.create({
    baseURL: API_URL,
    headers: { 'Content-Type': 'application/json' },
});

// İsteklere JWT ekleme
axiosInstance.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) config.headers.Authorization = `Bearer ${token}`;
        return config;
    },
    (error) => Promise.reject(error)
);

// Oturum kontrolü ve 401 yönetimi
axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
        // ZIRH: Eğer zaten login sayfasındaysak yönlendirme yapma (hata mesajı için)
        const isLoginPage = window.location.pathname === '/login';

        if (error.response?.status === 401 && !isLoginPage) {
            localStorage.removeItem('token');
            localStorage.removeItem('user'); // Varsa kullanıcı verisini de temizle
            window.location.href = '/login'; 
        }
        
        return Promise.reject(error);
    }
);