import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema({
  Title: { type: String, required: true, trim: true },
  Description: { type: String, required: true },
  // AuthService (PostgreSQL) tarafındaki User.Id (GUID) değerini referans alır.
  TeacherId: { type: String, required: true, index: true }, 
  Price: { type: Number, required: true, min: 0 },
  IsPublished: { type: Boolean, default: false },
  CreatedAt: { type: Date, default: Date.now }
});

export const Course = mongoose.model('Course', courseSchema);