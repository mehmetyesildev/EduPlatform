import { Course } from '../models/Course.js';
import { Video } from '../models/Video.js';
import { Enrollment } from '../models/Enrollment.js'; 
import logger from '../config/logger.js';
import fs from 'fs/promises';
import path from 'path'; 
import mongoose from 'mongoose'; // KRİTİK: ObjectId işlemleri için şart

// --- YARDIMCI METOTLAR ---
const getUserId = (req) => req.user?.sub || req.user?.id || req.user?.['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];
const getUserRole = (req) => req.user?.role || req.user?.['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];

// Yeni kurs oluşturma
export const createCourse = async (req, res) => {
  const { Title, Description, Price } = req.body;
  const userRole = getUserRole(req);
  const TeacherId = getUserId(req);
  
  // .NET claim'inden gelen fullName bilgisini farklı formatlarda yakalıyoruz
  const teacherName = req.user?.fullName || req.user?.['fullName'] || req.user?.name || "Eğitmen";

  if (userRole !== 'Öğretmen') {
    return res.status(403).json({ message: 'Yetki reddedildi. Sadece öğretmenler kurs oluşturabilir.' });
  }

  if (!TeacherId) {
    return res.status(401).json({ message: 'Eğitmen kimliği doğrulanamadı.' });
  }

  const newCourse = new Course({ 
    Title, 
    Description, 
    Price, 
    TeacherId,
    TeacherName: teacherName // İsmi doğrudan veritabanına mühürlüyoruz
  });
  
  await newCourse.save();
  logger.info(`Yeni kurs oluşturuldu. ID: ${newCourse._id}, Eğitmen: ${teacherName}`);
  return res.status(201).json({ data: newCourse });
};

// Kurs Satın Alma (Veri Tipi Zırhlı)
export const buyCourse = async (req, res) => {
  if (getUserRole(req) !== 'Öğrenci') {
    return res.status(403).json({ message: 'Sadece öğrenciler satın alabilir.' });
  }
  const { courseId } = req.params;
  try {
    const course = await Course.findById(courseId);
    if (!course || !course.IsPublished) return res.status(404).json({ message: 'Kurs bulunamadı.' });

    // HATA ÖNLEME: CourseId'yi string değil, fiziksel ObjectId olarak kaydediyoruz
    const enrollment = new Enrollment({ 
      StudentId: getUserId(req), 
      CourseId: new mongoose.Types.ObjectId(courseId) 
    });
    
    await enrollment.save(); 
    return res.status(200).json({ message: 'Kurs başarıyla satın alındı.' });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ message: 'Bu kursu zaten satın aldınız.' });
    return res.status(500).json({ message: 'Satın alma hatası.' });
  }
};

// ÖĞRENCİ: SATIN ALINAN KURSLARI GETİR (Performanslı Aggregate)
export const getStudentCourses = async (req, res) => {
    try {
        const studentId = getUserId(req); 
        
        // MongoDB Aggregate: Enrollment ile Courses tablolarını birleştiriyoruz
        const enrolledCourses = await Enrollment.aggregate([
            // 1. Bu öğrenciye ait kayıtları filtrele
            { $match: { StudentId: studentId } },
            
            // 2. String/ObjectId uyuşmazlığını pipeline içinde çözerek Join yap
            {
                $lookup: {
                    from: "courses", 
                    let: { c_id: "$CourseId" },
                    pipeline: [
                        { $match: { $expr: { $eq: ["$_id", { $toObjectId: "$$c_id" }] } } }
                    ],
                    as: "courseDetails"
                }
            },
            
            // 3. Veriyi düzleştir ve kütüphane için hazırla
            { $unwind: "$courseDetails" },
            { $replaceRoot: { newRoot: "$courseDetails" } }
        ]);
        
        return res.status(200).json({ data: enrolledCourses });
    } catch (error) {
        logger.error(`Kütüphane hatası: ${error.message}`);
        return res.status(500).json({ message: 'Kurslarınız getirilemedi.' });
    }
};

// --- DİĞER METOTLAR ---

export const uploadVideo = async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'Dosya seçilmedi.' });
  try {
    const newVideo = new Video({
      CourseId: req.params.courseId,
      Title: req.body.Title,
      Duration: req.body.Duration || 0,
      VideoUrl: `/uploads/videos/${req.file.filename}` 
    });
    await newVideo.save();
    return res.status(201).json({ data: newVideo });
  } catch (error) {
    if (req.file) await fs.unlink(req.file.path).catch(() => {});
    return res.status(500).json({ message: 'Video kaydedilemedi.' });
  }
};

export const getAllCourses = async (req, res) => {
  try {
    const courses = await Course.find({ IsPublished: true }).sort({ CreatedAt: -1 });
    return res.status(200).json({ data: courses });
  } catch (error) {
    return res.status(500).json({ message: 'Hata.' });
  }
};

export const getMyCourses = async (req, res) => {
  const courses = await Course.find({ TeacherId: getUserId(req) }).sort({ CreatedAt: -1 });
  return res.status(200).json({ data: courses });
};

export const publishCourse = async (req, res) => {
  const course = await Course.findByIdAndUpdate(req.params.courseId, { IsPublished: true }, { new: true });
  return res.status(200).json({ data: course });
};

export const deleteCourse = async (req, res) => {
  const { courseId } = req.params;
  await Video.deleteMany({ CourseId: courseId });
  await Enrollment.deleteMany({ CourseId: courseId }); 
  await Course.findByIdAndDelete(courseId);
  return res.status(200).json({ message: 'Silindi.' });
};

export const getCourseDetails = async (req, res) => {
  const course = await Course.findById(req.params.courseId);
  if (!course) return res.status(404).send();
  const videos = await Video.find({ CourseId: req.params.courseId });
  return res.status(200).json({ data: { course, videoCount: videos.length, videos } });
};

// Maskelenmiş isimle güvenli dosya indirme
export const downloadVideo = async (req, res) => {
  const { videoId } = req.params;
  const video = await Video.findById(videoId);
  
  if (!video) return res.status(404).json({ message: 'Video bulunamadı.' });

  // Fiziksel disk yolunu hazırla
  const safeUrl = video.VideoUrl.startsWith('/') ? video.VideoUrl.slice(1) : video.VideoUrl;
  const filePath = path.join(process.cwd(), safeUrl);

  // Dosya uzantısını al ve başlığı dosya ismine uygun hale getir
  const ext = path.extname(safeUrl);
  const safeTitle = video.Title.replace(/\s+/g, '_');
  const downloadName = `${safeTitle}${ext}`; 

  // Kullanıcıya maskelenmiş dosya ismiyle gönder
  res.download(filePath, downloadName);
};

export const watchVideo = async (req, res) => {
  const video = await Video.findById(req.params.videoId);
  res.sendFile(path.join(process.cwd(), video.VideoUrl.slice(1)));
};

export const updateCourse = async (req, res) => {
  const course = await Course.findOneAndUpdate({ _id: req.params.courseId, TeacherId: getUserId(req) }, req.body, { new: true });
  return res.status(200).json({ data: course });
};

export const deleteVideo = async (req, res) => {
  const video = await Video.findById(req.params.videoId);
  if (video?.VideoUrl) await fs.unlink(path.join(process.cwd(), video.VideoUrl.slice(1))).catch(() => {});
  await Video.findByIdAndDelete(req.params.videoId);
  return res.status(200).send();
};