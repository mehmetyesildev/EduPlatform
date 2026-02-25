import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import 'express-async-errors'; // Asenkron hataları yakalayıp global error handler'a iletir.
import { connectDB } from './config/db.js';
import { requestLogger } from './middlewares/requestLogger.js';
import logger from './config/logger.js';
import courseRoutes from './routes/courseRoutes.js';

dotenv.config();

const app = express();
connectDB();

app.use(cors());
app.use(express.json());
// Loglama middleware'i tüm rotalardan önce çalışmalıdır.
app.use(requestLogger); 

// Gateway ve Docker için canlılık testi.
app.get('/api/courses/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'CourseService ayakta!' });
});

// '/api/courses' ile başlayan tüm HTTP isteklerini courseRoutes modülüne yönlendirir.
app.use('/api/courses', courseRoutes);

// Bulunamayan rotalar için 404 yanıtı dön.
app.use((req, res, next) => res.status(404).json({ message: 'Uç nokta bulunamadı.' }));

// Global hata yakalayıcı.
app.use((err, req, res, next) => {
  logger.error(`Sistem Hatası: ${err.message}`);
  res.status(500).json({ message: 'Sunucu tarafında hata oluştu. Lütfen logları inceleyin.' });
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  logger.info(`CourseService ${PORT} portunda çalışmaya başladı.`);
});