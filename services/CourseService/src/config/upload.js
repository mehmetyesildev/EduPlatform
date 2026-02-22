import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';

// Videoların fiziksel olarak kaydedileceği ana dizin.
const uploadDir = path.join(process.cwd(), 'uploads', 'videos');

// Fail-Fast: Klasör yoksa uygulama çökmesin diye başlangıçta otomatik yaratılır.
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Belleği (RAM) şişirmemek için dosyalar doğrudan fiziksel diske yazılır (Stream).
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir); 
  },
  filename: (req, file, cb) => {
    //Kriptografik olarak güvenli UUID kullanılarak dosya çakışmaları önlendi.
    const uniqueSuffix = crypto.randomUUID();
    cb(null, `course-video-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

// Güvenlik: Zararlı yazılım yüklemelerini önlemek için sadece video MIME tiplerine izin verilir.
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('video/')) {
    cb(null, true);
  } else {
    cb(new Error('Güvenlik ihlali: Sadece video formatları yüklenebilir.'), false);
  }
};

export const upload = multer({
  storage: storage,
  limits: { fileSize: 500 * 1024 * 1024 }, // Sunucu çökmesini (DDoS/OOM) önlemek için max 500 MB sınırı.
  fileFilter: fileFilter
});