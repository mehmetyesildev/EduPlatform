import express from 'express';
import { 
  createCourse, uploadVideo, getAllCourses, getMyCourses, 
  publishCourse, deleteCourse, getCourseDetails, buyCourse, downloadVideo,
  updateCourse, deleteVideo, watchVideo, getStudentCourses 
} from '../controllers/CourseController.js';

// DİKKAT: checkEnrollment kalkanını da import ettik!
import { requireAuth, checkEnrollment } from '../middlewares/authMiddleware.js'; 
import { checkCourseOwnership } from '../middlewares/courseMiddleware.js';
import { upload } from '../config/upload.js';

const router = express.Router();

// Tümü için JWT zorunlu (Kimlik Doğrulama)
router.use(requireAuth);

// 1. ÖNCE SPESİFİK ROTALAR (Parametreli rotalardan önce gelmek ZORUNDA)
router.get('/', getAllCourses);
router.get('/my-courses', getMyCourses);
router.get('/enrolled', getStudentCourses); 

// GÜVENLİK KİLİDİ: İzleme ve indirme için "Satın Alma" (checkEnrollment) kontrolü eklendi!
router.get('/videos/:videoId/download', checkEnrollment, downloadVideo);
router.get('/videos/:videoId/watch', checkEnrollment, watchVideo); 

// 2. SONRA PARAMETRELİ (/:id) ROTALAR
router.get('/:courseId', getCourseDetails);
router.post('/:courseId/buy', buyCourse);
router.post('/', createCourse);

// 3. SAHİPLİK GEREKTİREN ROTALAR
router.put('/:courseId', checkCourseOwnership, updateCourse); 
router.delete('/:courseId/videos/:videoId', checkCourseOwnership, deleteVideo); 
router.post('/:courseId/videos', checkCourseOwnership, upload.single('video'), uploadVideo);
router.put('/:courseId/publish', checkCourseOwnership, publishCourse);
router.delete('/:courseId', checkCourseOwnership, deleteCourse);


export default router;