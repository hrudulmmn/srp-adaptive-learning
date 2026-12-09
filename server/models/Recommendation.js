import mongoose from 'mongoose';

export const RECOMMENDATION_TYPES = ['next_activity', 'practice_step', 'revision', 'observe', 'home_school_gap'];

const recommendationSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'StudentProfile', required: true, index: true },
    activityId: { type: mongoose.Schema.Types.ObjectId, ref: 'Activity', required: true },
    stepOrder: { type: Number, default: null },
    recommendationType: { type: String, enum: RECOMMENDATION_TYPES, required: true },
    reason: { type: String, required: true, trim: true, maxlength: 600 },
    supportingData: { type: mongoose.Schema.Types.Mixed, default: {} },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending', index: true },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

recommendationSchema.index({ studentId: 1, status: 1, activityId: 1, recommendationType: 1, stepOrder: 1 });

export default mongoose.model('Recommendation', recommendationSchema);
