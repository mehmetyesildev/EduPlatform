import mongoose from 'mongoose'; 
import { Course } from '../models/Course.js';
import logger from '../config/logger.js';

export const checkCourseOwnership = async (req, res, next) => {
  try {
    const { courseId } = req.params; 
    
    // JWT içinden Rol ve Kimlik bilgilerini yakala
    const userRole = req.user.role || req.user['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
    const TeacherId = req.user.sub || req.user.id || req.user['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];

    // 1. GÜVENLİK DUVARI: İstek atan kişi Öğretmen mi? (MongoDB'yi yormadan Fail-Fast)
    if (userRole !== 'Öğretmen') {
      logger.warn(`Yetkisiz erişim denemesi. Rol: ${userRole}, İşlem: Video Yükleme`);
      return res.status(403).json({ message: 'Yetki reddedildi. Sadece öğretmenler kurs yönetimi yapabilir.' });
    }

    // 2. GÜVENLİK DUVARI: CastError engellemesi
    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      logger.warn(`Geçersiz Kurs ID formatı denemesi: ${courseId}`);
      return res.status(400).json({ message: 'Geçersiz kurs kimliği formatı.' });
    }

    const course = await Course.findById(courseId);
    
    // 3. GÜVENLİK DUVARI: Kurs var mı?
    if (!course) {
      logger.warn(`Olmayan kursa işlem denemesi. İptal edildi. KursID: ${courseId}`);
      return res.status(404).json({ message: 'Kurs bulunamadı. İşlem durduruldu.' });
    }

    // 4. GÜVENLİK DUVARI: IDOR Koruması (Bu kurs bu öğretmene mi ait?)
    if (course.TeacherId !== TeacherId) {
      logger.warn(`Güvenlik İhlali: Sahiplik reddedildi. Eğitmen: ${TeacherId}`);
      return res.status(403).json({ message: 'Yetki reddedildi. Sadece kendi kursunuzda işlem yapabilirsiniz.' });
    }

    // Tüm kontroller başarılıysa Multer'a geçit ver
    next();
    
  } catch (error) {
    logger.error(`Sahiplik kontrolü sırasında hata: ${error.message}`);
    res.status(500).json({ message: 'Sistem hatası oluştu.' });
  }
};