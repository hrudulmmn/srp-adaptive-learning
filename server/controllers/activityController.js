import Activity, { ACTIVITY_CATEGORIES, DIFFICULTIES } from '../models/Activity.js';
import Assignment from '../models/Assignment.js';
import User from '../models/User.js';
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

async function adminCreatedIds() {
  const admins = await User.find({ role: 'admin' }, '_id');
  return admins.map((a) => a._id);
}

function canReadActivity(activity, user, adminIds = []) {
  if (!activity) return false;
  if (user.role === 'admin' || user.role === 'student') return true;
  if (activity.isPlatform) return true;
  const creator = String(activity.createdBy?._id || activity.createdBy);
  if (creator === String(user._id)) return true;
  return adminIds.some((id) => String(id) === creator);
}

export const createActivity = asyncHandler(async (req, res) => {
  const activity = await Activity.create({
    ...buildPayload(req.body),
    createdBy: req.user._id,
    isPlatform: req.user.role === 'admin',
  });
  res.status(201).json({ activity });
});

export const listActivities = asyncHandler(async (req, res) => {
  let filter = {};
  if (req.user.role !== 'admin') {
    const admins = await adminCreatedIds();
    // Teachers (including newly created) see their own, platform-marked, and any admin-created activity.
    filter = { $or: [{ createdBy: req.user._id }, { isPlatform: true }, { createdBy: { $in: admins } }] };
  }
  const activities = await Activity.find(filter).sort({ isPlatform: -1, updatedAt: -1 });
  const counts = await Assignment.aggregate([
    { $match: { activityId: { $in: activities.map((a) => a._id) } } },
    { $group: { _id: '$activityId', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
  const adminIds = req.user.role === 'admin' ? [] : await adminCreatedIds();
  const adminSet = new Set(adminIds.map((id) => String(id)));
  res.json({
    activities: activities.map((a) => {
      const obj = a.toObject();
      const creator = String(obj.createdBy?._id || obj.createdBy);
      const platform = Boolean(obj.isPlatform || adminSet.has(creator));
      return { ...obj, isPlatform: platform, assignmentCount: countMap.get(String(a._id)) || 0 };
    }),
  });
});

export const getActivity = asyncHandler(async (req, res) => {
  const activity = await Activity.findById(req.params.id);
  if (!activity) throw new ApiError(404, 'Activity not found');
  const admins = req.user.role === 'teacher' ? await adminCreatedIds() : [];
  if (!canReadActivity(activity, req.user, admins)) {
    throw new ApiError(403, 'You do not have access to this activity');
  }
  res.json({ activity });
});

export const duplicateActivity = asyncHandler(async (req, res) => {
  const source = await Activity.findById(req.params.id);
  if (!source) throw new ApiError(404, 'Activity not found');
  const admins = req.user.role === 'teacher' ? await adminCreatedIds() : [];
  if (!canReadActivity(source, req.user, admins)) {
    throw new ApiError(403, 'You do not have access to this activity');
  }

  const copy = await Activity.create({
    title: `${source.title} (copy)`,
    description: source.description,
    category: source.category,
    difficulty: source.difficulty,
    coverImage: source.coverImage,
    estimatedMinutes: source.estimatedMinutes,
    steps: source.steps.map((step, index) => ({
      title: step.title,
      instruction: step.instruction,
      image: step.image,
      audio: step.audio || '',
      order: index,
    })),
    createdBy: req.user._id,
    isPlatform: false,
    sourceActivity: source._id,
  });

  res.status(201).json({ activity: copy });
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
