import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import 'express-async-errors'; 
import { connectDB } from './config/db.js';
import { requestLogger } from './middlewares/requestLogger.js';
import logger from './config/logger.js';
import courseRoutes from './routes/courseRoutes.js';

import swaggerUi from 'swagger-ui-express';

dotenv.config();

const app = express();
connectDB();

app.use(cors());
app.use(express.json());
app.use(requestLogger); 

// ---SWAGGER KONFİGÜRASYONU ---
const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'EduPlatform Course API',
    version: '1.0.0',
    description: 'Eğitim Yönetim Platformu - Kurs ve Video Yönetim Servisi Dökümantasyonu.',
    contact: {
      name: 'Mehmet Yeşil',
      email: 'iletisim@mehmetyesil.com' 
    }
  },
  servers: [
    { url: 'http://localhost', description: 'API Gateway (Production)' },
    { url: 'http://localhost:5001', description: 'Local Development' }
  ],
  paths: {
    "/api/courses": {
      "get": {
        "summary": "Tüm Kursları Listele",
        "description": "Yayında olan tüm kursları getirir.",
        "tags": ["Courses"],
        "responses": { "200": { "description": "Başarılı İşlem" } }
      },
      "post": {
        "summary": "Yeni Kurs Oluştur",
        "description": "Sisteme yeni bir kurs ekler (Sadece Öğretmenler).",
        "tags": ["Courses"],
        "responses": { "201": { "description": "Kurs başarıyla oluşturuldu" } }
      }
    },
    "/api/courses/{courseId}/buy": {
      "post": {
        "summary": "Kurs Satın Al",
        "description": "Öğrencinin belirtilen kursu satın almasını sağlar.",
        "tags": ["Enrollment"],
        "parameters": [
          { "name": "courseId", "in": "path", "required": true, "schema": { "type": "string" } }
        ],
        "responses": { "200": { "description": "Satın alma başarılı" } }
      }
    }
  }
};

// Gateway (80 Portu) üzerinden erişilebilmesi için rotayı tam veriyoruz
app.use('/api/courses/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
// ------------------------------
// SADECE geliştirme (development) ortamında Swagger arayüzüne izin ver.
// Canlı sunucuda (Production) bilgi sızıntısını (Information Exposure) önlemek için kapat!
if (process.env.NODE_ENV !== 'production') {
  app.use('/api/courses/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
  logger.info("⚠️ DIKKAT: Swagger UI Geliştirme Ortamı İçin Aktif Edildi.");
} else {
  // Production'da birisi bu adrese girmeye çalışırsa 404 döner.
  logger.info("🔒 GÜVENLİK: Canlı ortam (Production) algılandı, Swagger arayüzü kilitlendi.");
}

app.get('/api/courses/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'CourseService ayakta!' });
});

app.use('/api/courses', courseRoutes);

app.use((req, res, next) => res.status(404).json({ message: 'Uç nokta bulunamadı.' }));

app.use((err, req, res, next) => {
  logger.error(`Sistem Hatası: ${err.message}`);
  res.status(500).json({ message: 'Sunucu tarafında hata oluştu. Lütfen logları inceleyin.' });
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  logger.info(`CourseService ${PORT} portunda çalışmaya başladı.`);
});