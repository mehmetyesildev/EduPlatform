import jwt from 'jsonwebtoken';
import logger from '../config/logger.js';
import { Enrollment } from '../models/Enrollment.js';
import { Video } from '../models/Video.js';
import { Course } from '../models/Course.js';

// 1. ADIM: KİMLİK DOĞRULAMA (Authentication)
export const requireAuth = (req, res, next) => {
  let token = null;
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.query.token) {
    token = req.query.token;
  }

  if (!token) {
    return res.status(401).json({ message: 'Erişim reddedildi. Token eksik.' });
  }

  try {
    const secretKey = process.env.JWT_SECRET || 'EduPlatformSecretKey2025';
    const decoded = jwt.verify(token, secretKey);
    req.user = decoded; 
    next(); 
  } catch (error) {
    logger.warn(`Geçersiz token denemesi: ${error.message}`);
    return res.status(401).json({ message: 'Geçersiz veya süresi dolmuş token.' });
  }
};

// 2. ADIM: SATIN ALMA KONTROLÜ (Authorization)
export const checkEnrollment = async (req, res, next) => {
  try {
    const { videoId } = req.params;
    const userId = req.user?.sub || req.user?.id; // Token'dan gelen kullanıcı ID'si

    // Videonun hangi kursa ait olduğunu buluyoruz
    const video = await Video.findById(videoId);
    if (!video) return res.status(404).json({ message: 'Video bulunamadı.' });

    // Kurs sahibini (Eğitmeni) kontrol et: Kendi videosunu izleyebilmeli
    const course = await Course.findById(video.CourseId);
    if (course && course.TeacherId === userId) {
      return next(); // Eğitmense geçebilir
    }

    // Öğrenci bu kursu satın almış mı?
    const isEnrolled = await Enrollment.findOne({ 
      StudentId: userId, 
      CourseId: video.CourseId 
    });

    if (!isEnrolled) {
      logger.warn(`Yetkisiz video izleme denemesi! User: ${userId}, Video: ${videoId}`);
      return res.status(403).json({ message: 'Bu içeriğe erişmek için kursu satın almalısınız.' });
    }

    next(); // Satın almış, izleyebilir
  } catch (error) {
    logger.error(`Yetki kontrol hatası: ${error.message}`);
    return res.status(500).json({ message: 'Erişim yetkisi doğrulanırken hata oluştu.' });
  }
};