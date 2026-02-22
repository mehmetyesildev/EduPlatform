import logger from '../config/logger.js';

export const requestLogger = (req, res, next) => {
  const start = Date.now();

  // Servis performansını (Latency) ölçmek için HTTP yanıt süresini hesapla.
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info(`İstek: ${req.method} ${req.originalUrl} - Yanıt: HTTP ${res.statusCode} - Süre: ${duration}ms`);
  });

  res.on('error', (err) => logger.error(`Kritik Hata: ${req.method} ${req.originalUrl} - Hata: ${err.message}`));
  
  next();
};