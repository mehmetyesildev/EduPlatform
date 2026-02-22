import mongoose from 'mongoose';
import logger from './logger.js';

export const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    logger.info('MongoDB bağlantısı başarıyla kuruldu.');
  } catch (error) {
    // Veritabanı yoksa mikroservisin zombi gibi ayakta durmasının bir anlamı yoktur.
    // Docker'ın konteyneri yeniden başlatması (Restart Policy) için kasıtlı olarak çökertiyoruz (Fail-Fast)
    logger.error(`MongoDB bağlantı hatası: ${error.message}`);
    process.exit(1);
  }
};