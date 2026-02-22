import winston from 'winston';
import 'winston-daily-rotate-file';
import path from 'path';

// İsterlere uygun olarak fiziksel dosya loglaması (Rolling File) yapılandırıldı.
const fileRotateTransport = new winston.transports.DailyRotateFile({
  filename: path.join(process.cwd(), 'Logs', 'course-service-%DATE%.log'),
  datePattern: 'YYYY-MM-DD',
  maxFiles: '14d', // 14 günden eski logları temizle.
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.printf(({ timestamp, level, message }) => `[${timestamp}] ${level.toUpperCase()}: ${message}`)
  )
});

const consoleTransport = new winston.transports.Console({
  format: winston.format.combine(winston.format.colorize(), winston.format.simple())
});

const logger = winston.createLogger({ transports: [fileRotateTransport, consoleTransport] });
export default logger;