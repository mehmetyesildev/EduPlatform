import mongoose from 'mongoose';

// Kurs satın alma kayıtları
const enrollmentSchema = new mongoose.Schema({
  StudentId: {
    type: String, 
    required: true,
    index: true
  },
  CourseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  PurchasedAt: {
    type: Date,
    default: Date.now
  }
});

// Çifte satın almayı MongoDB seviyesinde engelle
enrollmentSchema.index({ StudentId: 1, CourseId: 1 }, { unique: true });

export const Enrollment = mongoose.model('Enrollment', enrollmentSchema);