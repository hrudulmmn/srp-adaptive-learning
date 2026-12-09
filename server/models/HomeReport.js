import mongoose from 'mongoose';
import { PERFORMANCE_LEVELS } from './LearningSession.js';

const reportStepSchema = new mongoose.Schema(
  {
    stepOrder: { type: Number, required: true },
    title: { type: String, trim: true, default: '' },
    completed: { type: Boolean, default: false },
    assistanceType: { type: String, default: null },
    attempts: { type: Number, default: 1 },
    timeTaken: { type: Number, default: 0 },
    helpRequests: { type: Number, default: 0 },
  },
  { _id: false }
);

const replySchema = new mongoose.Schema(
  {
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    authorRole: { type: String, enum: ['teacher', 'admin'], required: true },
    message: { type: String, trim: true, maxlength: 1000, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const homeReportSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'StudentProfile', required: true, index: true },
    submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    activityId: { type: mongoose.Schema.Types.ObjectId, ref: 'Activity', required: true },
    learningSessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'LearningSession', required: true },
    performance: { type: String, enum: PERFORMANCE_LEVELS, required: true },
    stepResults: { type: [reportStepSchema], default: [] },
    observations: { type: String, trim: true, maxlength: 1000, default: '' },
    // Legacy single-feedback fields kept so old reports still display; new replies go to replies.
    teacherFeedback: { type: String, trim: true, maxlength: 1000, default: '' },
    feedbackBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    feedbackAt: { type: Date, default: null },
    replies: { type: [replySchema], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model('HomeReport', homeReportSchema);
