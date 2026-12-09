import mongoose from 'mongoose';

const studentProfileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    assignedTeacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    age: { type: Number, min: 3, max: 99 },
    learningPreferences: { type: String, trim: true, maxlength: 500, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('StudentProfile', studentProfileSchema);
