import mongoose from 'mongoose';

const videoSchema = new mongoose.Schema({
  // Her video bir kursa bağlı olmalıdır.
  CourseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  Title: { type: String, required: true },
  // Veritabanını şişirmemek için videonun fiziksel dosya yolu tutulur.
  VideoUrl: { type: String, required: true }, 
  Duration: { type: Number, required: true },
  CreatedAt: { type: Date, default: Date.now }
});

export const Video = mongoose.model('Video', videoSchema);