import mongoose from 'mongoose';

export const PERFORMANCE_LEVELS = ['independent', 'some_assistance', 'continuous_assistance', 'not_completed'];
export const ASSISTANCE_TYPES = ['visual_prompt', 'verbal_prompt', 'demonstration', 'physical_assistance'];

const stepResultSchema = new mongoose.Schema(
  {
    stepId: { type: mongoose.Schema.Types.ObjectId },
    stepOrder: { type: Number, required: true, min: 0 },
    title: { type: String, trim: true, default: '' },
    completed: { type: Boolean, default: false },
    assistanceType: { type: String, enum: [...ASSISTANCE_TYPES, null], default: null },
    attempts: { type: Number, min: 1, default: 1 },
    timeTaken: { type: Number, min: 0, default: 0 },
    helpRequests: { type: Number, min: 0, default: 0 },
  },
  { _id: false }
);

const learningSessionSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'StudentProfile', required: true, index: true },
    activityId: { type: mongoose.Schema.Types.ObjectId, ref: 'Activity', required: true, index: true },
    environment: { type: String, enum: ['school', 'home'], required: true },
    stepResults: { type: [stepResultSchema], default: [] },
    performance: { type: String, enum: PERFORMANCE_LEVELS, required: true },
    stepsCompleted: { type: Number, min: 0, default: 0 },
    stepsIndependent: { type: Number, min: 0, default: 0 },
    attempts: { type: Number, min: 1, default: 1 },
    duration: { type: Number, min: 0, default: 0 },
    observations: { type: String, trim: true, maxlength: 1000, default: '' },
    recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    completedAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

learningSessionSchema.index({ studentId: 1, completedAt: -1 });

export default mongoose.model('LearningSession', learningSessionSchema);
