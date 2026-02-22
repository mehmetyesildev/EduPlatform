import { Course } from '../models/Course.js';
import { Video } from '../models/Video.js';
import { Enrollment } from '../models/Enrollment.js'; // YENİ: Satın alma modeli eklendi
import logger from '../config/logger.js';
import fs from 'fs/promises';
import path from 'path'; 

// --- YARDIMCI METOTLAR (Kod tekrarını önlemek için) ---
const getUserId = (req) => req.user?.sub || req.user?.id || req.user?.['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];
const getUserRole = (req) => req.user?.role || req.user?.['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];

// Yeni kurs oluşturma
export const createCourse = async (req, res) => {
  const { Title, Description, Price } = req.body;
  const userRole = getUserRole(req);
  const TeacherId = getUserId(req);

  if (userRole !== 'Öğretmen') {
    return res.status(403).json({ message: 'Yetki reddedildi. Sadece öğretmenler kurs oluşturabilir.' });
  }

  if (!TeacherId) {
    return res.status(401).json({ message: 'Eğitmen kimliği doğrulanamadı.' });
  }

  const newCourse = new Course({ Title, Description, Price, TeacherId });
  await newCourse.save();

  logger.info(`Yeni kurs oluşturuldu. ID: ${newCourse._id}, Eğitmen: ${TeacherId}`);
  return res.status(201).json({ message: 'Kurs başarıyla oluşturuldu.', data: newCourse });
};

// Kursa video yükleme
export const uploadVideo = async (req, res) => {
  const { courseId } = req.params; 
  const { Title, Duration } = req.body;

  if (!req.file) {
    logger.warn(`Video yükleme başarısız: Dosya bulunamadı. KursID: ${courseId}`);
    return res.status(400).json({ message: 'Lütfen geçerli bir video dosyası seçin.' });
  }

  try {
    const newVideo = new Video({
      CourseId: courseId,
      Title,
      Duration,
      VideoUrl: `/uploads/videos/${req.file.filename}` 
    });

    await newVideo.save();
    logger.info(`Video eklendi. KursID: ${courseId}, VideoUrl: ${newVideo.VideoUrl}`);
    return res.status(201).json({ message: 'Video başarıyla yüklendi.', data: newVideo });
    
  } catch (error) {
    await fs.unlink(req.file.path).catch(err => logger.error(`Silme hatası: ${err.message}`));
    logger.error(`Video DB'ye kaydedilemedi: ${error.message}`);
    return res.status(500).json({ message: 'Video kaydedilirken hata oluştu.' });
  }
};

// Sadece yayında olan kursları listele
export const getAllCourses = async (req, res) => {
  const courses = await Course.find({ IsPublished: true }).sort({ CreatedAt: -1 });
  return res.status(200).json({ message: 'Kurslar listelendi.', data: courses });
};

// Eğitmenin kendi oluşturduğu kursları getir
export const getMyCourses = async (req, res) => {
  const TeacherId = getUserId(req);
  const courses = await Course.find({ TeacherId }).sort({ CreatedAt: -1 });
  return res.status(200).json({ message: 'Kendi kurslarınız.', data: courses });
};

// Kursu yayına (Published) al
export const publishCourse = async (req, res) => {
  const { courseId } = req.params;
  const course = await Course.findByIdAndUpdate(courseId, { IsPublished: true }, { new: true });
  logger.info(`Kurs yayına alındı. ID: ${courseId}`);
  return res.status(200).json({ message: 'Kurs yayına alındı.', data: course });
};

// Kursu, videoları ve satın alma kayıtlarını sil
export const deleteCourse = async (req, res) => {
  const { courseId } = req.params;
  const videos = await Video.find({ CourseId: courseId });

  // 1. Videoları fiziksel diskten sil
  for (const video of videos) {
    if (video.VideoUrl) {
      const safeUrl = video.VideoUrl.startsWith('/') ? video.VideoUrl.slice(1) : video.VideoUrl;
      const filePath = path.join(process.cwd(), safeUrl);
      await fs.unlink(filePath).catch(err => logger.error(`Silme atlandı: ${err.message}`));
    }
  }

  // 2. Veritabanı temizliği
  await Video.deleteMany({ CourseId: courseId });
  await Enrollment.deleteMany({ CourseId: courseId }); // YENİ: Öğrenci kayıtlarını da temizle
  await Course.findByIdAndDelete(courseId);

  logger.info(`Kurs ve içerikleri silindi. ID: ${courseId}`);
  return res.status(200).json({ message: 'Kurs ve içerikleri silindi.' });
};

// ==========================================================
// YENİ EKLENEN 3 KRİTİK İŞLEM (MÜLAKAT İSTERLERİ)
// ==========================================================

// 1. Kurs Detayları (Video Sayısı ile birlikte)
export const getCourseDetails = async (req, res) => {
  const { courseId } = req.params;
  const course = await Course.findById(courseId);
  
  if (!course) return res.status(404).json({ message: 'Kurs bulunamadı.' });

  const videos = await Video.find({ CourseId: courseId });
  
  return res.status(200).json({
    message: 'Kurs detayları.',
    data: { course, videoCount: videos.length, videos }
  });
};

// 2. Kurs Satın Alma (Rol ve Yayın Durumu Kontrollü)
export const buyCourse = async (req, res) => {
  // 1. GÜVENLİK DUVARI: Rol Kontrolü
  if (getUserRole(req) !== 'Öğrenci') {
    return res.status(403).json({ message: 'Yetki reddedildi. Sadece öğrenciler kurs satın alabilir.' });
  }

  const { courseId } = req.params;

  try {
    // 2. GÜVENLİK DUVARI: Kurs var mı ve yayında mı?
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Satın alınmak istenen kurs bulunamadı.' });
    }

    // KRİTİK KONTROL: Eğer kurs henüz yayına alınmadıysa satın almayı engelle
    if (!course.IsPublished) {
      logger.warn(`Taslak aşamasındaki kursa satın alma denemesi. KursID: ${courseId}, User: ${getUserId(req)}`);
      return res.status(400).json({ message: 'Bu kurs henüz satışa açılmamıştır.' });
    }

    // 3. İŞLEM: Kayıt oluştur (Unique index sayesinde çifte alımı MongoDB engeller)
    const enrollment = new Enrollment({ 
      StudentId: getUserId(req), 
      CourseId: courseId 
    });
    
    await enrollment.save(); 
    
    logger.info(`Satın alma başarılı. Öğrenci: ${getUserId(req)}, Kurs: ${courseId}`);
    return res.status(200).json({ message: 'Kurs başarıyla satın alındı.' });

  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Bu kursu zaten satın aldınız.' });
    }
    logger.error(`Satın alma hatası: ${err.message}`);
    return res.status(500).json({ message: 'Satın alma işlemi sırasında bir hata oluştu.' });
  }
};

// 3. GÜVENLİ Video İndirme (Korumalı)
export const downloadVideo = async (req, res) => {
  const { videoId } = req.params;
  const UserId = getUserId(req);
  const userRole = getUserRole(req);

  const video = await Video.findById(videoId);
  if (!video) return res.status(404).json({ message: 'Video bulunamadı.' });

  const course = await Course.findById(video.CourseId);
  if (!course) return res.status(404).json({ message: 'Videoya ait kurs bulunamadı.' });

  // GÜVENLİK DUVARI: İzinsiz İndirme Koruması
  let canDownload = false;

  if (userRole === 'Öğretmen' && course.TeacherId === UserId) {
    canDownload = true; // Kendi kursu, indirebilir
  } else {
    // Öğrenciyse satın almış mı diye kontrol et
    const isEnrolled = await Enrollment.findOne({ StudentId: UserId, CourseId: video.CourseId });
    if (isEnrolled) canDownload = true;
  }

  if (!canDownload) {
    logger.warn(`İzinsiz indirme denemesi. User: ${UserId}, Video: ${videoId}`);
    return res.status(403).json({ message: 'Bu videoyu indirmek için kursu satın almalısınız.' });
  }

  const safeUrl = video.VideoUrl.startsWith('/') ? video.VideoUrl.slice(1) : video.VideoUrl;
  const filePath = path.join(process.cwd(), safeUrl);

  res.download(filePath, `${video.Title}.mp4`, (err) => {
    if (err) logger.error(`İndirme hatası: ${err.message}`);
  });
};