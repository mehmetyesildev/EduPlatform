import { axiosInstance } from './axiosInstance';

const BASE_URL = '/courses'; 

// Ortak Endpointler

// Tüm aktif kurslar (Marketplace için)
export const getAllCourses = async () => {
    const response = await axiosInstance.get(BASE_URL);
    return response.data;
};

// Kurs detayı ve video listesi
export const getCourseDetails = async (courseId) => {
    const response = await axiosInstance.get(`${BASE_URL}/${courseId}`);
    return response.data;
};

// Eğitmen İşlemleri 

export const getMyCourses = async () => {
    const response = await axiosInstance.get(`${BASE_URL}/my-courses`);
    return response.data;
};

export const createCourse = async (courseData) => {
    const response = await axiosInstance.post(BASE_URL, courseData);
    return response.data;
};

export const updateCourse = async (courseId, courseData) => {
    const response = await axiosInstance.put(`${BASE_URL}/${courseId}`, courseData);
    return response.data;
};

export const deleteCourse = async (courseId) => {
    const response = await axiosInstance.delete(`${BASE_URL}/${courseId}`);
    return response.data;
};

// Kursu taslaktan yayına alma
export const publishCourse = async (courseId) => {
    const response = await axiosInstance.put(`${BASE_URL}/${courseId}/publish`);
    return response.data;
};

export const deleteVideo = async (courseId, videoId) => {
    const response = await axiosInstance.delete(`${BASE_URL}/${courseId}/videos/${videoId}`);
    return response.data;
};

// Video upload (Progress bar takibi ile multipart gönderim)
export const uploadVideo = async (courseId, videoData, onProgressCallback) => {
    return await axiosInstance.post(`${BASE_URL}/${courseId}/videos`, videoData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
            if (progressEvent.total) {
                const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                onProgressCallback(percent);
            }
        },
    });
};

// Öğrenci İşlemleri

//  Öğrencinin satın aldığı kursları Kütüphanesi için getirir
export const getStudentCourses = async () => {
    const response = await axiosInstance.get(`${BASE_URL}/enrolled`);
    return response.data;
};

// Öğrencinin kurs satın alması
export const buyCourse = async (courseId) => {
    const response = await axiosInstance.post(`${BASE_URL}/${courseId}/buy`);
    return response.data;
};