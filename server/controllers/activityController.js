import Activity, { ACTIVITY_CATEGORIES, DIFFICULTIES } from '../models/Activity.js';
import Assignment from '../models/Assignment.js';
import { ApiError, asyncHandler } from '../utils/http.js';

function buildPayload(body) {
  const { title, description, category, difficulty, coverImage, estimatedMinutes, steps } = body;
  if (!title?.trim() || !description?.trim()) throw new ApiError(400, 'Title and description are required');
  if (!ACTIVITY_CATEGORIES.includes(category)) throw new ApiError(400, 'Choose a valid category');
  if (!DIFFICULTIES.includes(difficulty)) throw new ApiError(400, 'Choose a valid difficulty');
  if (!Array.isArray(steps) || !steps.length) throw new ApiError(400, 'Add at least one step');

  return {
    title: title.trim(),
    description: description.trim(),
    category,
    difficulty,
    coverImage: coverImage || 'objects',
    estimatedMinutes: Number(estimatedMinutes) || 10,
    steps: steps.map((step, index) => {
      if (!step.title?.trim() || !step.instruction?.trim()) {
        throw new ApiError(400, `Step ${index + 1} needs a title and instruction`);
      }
      return {
        title: step.title.trim(),
        instruction: step.instruction.trim(),
        image: step.image || 'objects',
        audio: step.audio || '',
        order: index,
      };
    }),
  };
}

export const createActivity = asyncHandler(async (req, res) => {
  const activity = await Activity.create({ ...buildPayload(req.body), createdBy: req.user._id });
  res.status(201).json({ activity });
});

export const listActivities = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { createdBy: req.user._id };
  const activities = await Activity.find(filter).sort({ updatedAt: -1 });
  const counts = await Assignment.aggregate([
    { $match: { activityId: { $in: activities.map((a) => a._id) } } },
    { $group: { _id: '$activityId', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
  res.json({
    activities: activities.map((a) => ({
      ...a.toObject(),
      assignmentCount: countMap.get(String(a._id)) || 0,
    })),
  });
});

export const getActivity = asyncHandler(async (req, res) => {
  const activity = await Activity.findById(req.params.id);
  if (!activity) throw new ApiError(404, 'Activity not found');
  if (
    String(activity.createdBy) !== String(req.user._id) &&
    !['student', 'admin'].includes(req.user.role)
  ) {
    throw new ApiError(403, 'You do not have access to this activity');
  }
  res.json({ activity });
});

export const updateActivity = asyncHandler(async (req, res) => {
  const filter =
    req.user.role === 'admin'
      ? { _id: req.params.id }
      : { _id: req.params.id, createdBy: req.user._id };
  const activity = await Activity.findOne(filter);
  if (!activity) throw new ApiError(404, 'Activity not found');
  Object.assign(activity, buildPayload(req.body));
  await activity.save();
  res.json({ activity });
});

export const deleteActivity = asyncHandler(async (req, res) => {
  const filter =
    req.user.role === 'admin'
      ? { _id: req.params.id }
      : { _id: req.params.id, createdBy: req.user._id };
  const activity = await Activity.findOne(filter);
  if (!activity) throw new ApiError(404, 'Activity not found');

  const assignments = await Assignment.countDocuments({ activityId: activity._id });
  if (assignments) {
    throw new ApiError(409, 'This activity is assigned to students. Keep it so their history stays intact.');
  }
  await activity.deleteOne();
  res.json({ message: 'Activity deleted' });
});
