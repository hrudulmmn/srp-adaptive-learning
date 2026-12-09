import mongoose from 'mongoose';

export const ACTIVITY_CATEGORIES = ['daily-living', 'cognitive', 'communication', 'motor', 'academic'];
export const DIFFICULTIES = ['easy', 'medium', 'challenging'];

const stepSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Step title is required'], trim: true, maxlength: 120 },
  instruction: { type: String, required: [true, 'Step instruction is required'], trim: true, maxlength: 500 },
  image: { type: String, default: 'objects' },
  audio: { type: String, trim: true, default: '' },
  order: { type: Number, required: true, min: 0 },
});

const activitySchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 120 },
    description: { type: String, required: [true, 'Description is required'], trim: true, maxlength: 600 },
    category: { type: String, enum: ACTIVITY_CATEGORIES, required: true },
    difficulty: { type: String, enum: DIFFICULTIES, required: true },
    coverImage: { type: String, default: 'objects' },
    estimatedMinutes: { type: Number, min: 1, max: 120, default: 10 },
    steps: {
      type: [stepSchema],
      validate: {
        validator: (steps) => steps.length > 0,
        message: 'An activity needs at least one step',
      },
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    isPlatform: { type: Boolean, default: false, index: true },
    sourceActivity: { type: mongoose.Schema.Types.ObjectId, ref: 'Activity', default: null },
  },
  { timestamps: true }
);

export default mongoose.model('Activity', activitySchema);
