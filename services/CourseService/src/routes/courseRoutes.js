import express from 'express';
import { 
  createCourse, uploadVideo, getAllCourses, getMyCourses, 
  publishCourse, deleteCourse, getCourseDetails, buyCourse, downloadVideo
} from '../controllers/CourseController.js';
import { requireAuth } from '../middlewares/authMiddleware.js';
import { checkCourseOwnership } from '../middlewares/courseMiddleware.js';
import { upload } from '../config/upload.js';

const router = express.Router();

// Tümü için JWT zorunlu
router.use(requireAuth);

// 1. ÖNCE SPESİFİK ROTALAR (CastError Çarpışmasını Önlemek İçin)
router.get('/', getAllCourses);
router.get('/my-courses', getMyCourses);
router.get('/videos/:videoId/download', downloadVideo);

// 2. SONRA PARAMETRELİ (/:id) ROTALAR
router.get('/:courseId', getCourseDetails);
router.post('/:courseId/buy', buyCourse);
router.post('/', createCourse);

// 3. SAHİPLİK GEREKTİREN ROTALAR
router.post('/:courseId/videos', checkCourseOwnership, upload.single('video'), uploadVideo);
router.put('/:courseId/publish', checkCourseOwnership, publishCourse);
router.delete('/:courseId', checkCourseOwnership, deleteCourse);

export default router;