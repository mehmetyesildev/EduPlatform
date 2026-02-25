import { axiosInstance } from './axiosInstance';

export const loginRequest = async (credentials) => {
    const response = await axiosInstance.post('/auth/login', credentials);
    return response.data;
};

export const registerRequest = async (userData) => {
    const response = await axiosInstance.post('/auth/register', userData);
    return response.data;
};
// YENİ: Şifre Değiştirme İsteği
export const changePasswordRequest = async (passwords) => {
    // Backend'de AuthService (C#) tarafına istek atıyoruz
    const response = await axiosInstance.post('/auth/change-password', passwords);
    return response.data;
};