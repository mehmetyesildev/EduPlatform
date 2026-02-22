import jwt from 'jsonwebtoken';
import logger from '../config/logger.js';

export const requireAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Erişim reddedildi. Token eksik veya hatalı format.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const secretKey = process.env.JWT_SECRET;
    
    // SUNUCU HATASI (500): Şifre sistemde tanımlı değilse
    if (!secretKey) {
      logger.error('Kritik Hata: .env dosyasında JWT_SECRET bulunamadı!');
      return res.status(500).json({ message: 'Sunucu konfigürasyon hatası.' });
    }

    // KULLANICI HATASI (401): Token geçersizse jwt.verify zaten kendi hatasını fırlatır ve catch'e düşer.
    const decoded = jwt.verify(token, secretKey);
    req.user = decoded; 
    
    next(); 
  } catch (error) {
    logger.warn(`Sızma veya süresi dolmuş token denemesi: ${error.message}`);
    return res.status(401).json({ message: 'Geçersiz veya süresi dolmuş token.' });
  }
};