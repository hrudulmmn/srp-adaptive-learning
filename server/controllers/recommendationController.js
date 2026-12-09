import Assignment from '../models/Assignment.js';
import Recommendation from '../models/Recommendation.js';
import StudentProfile from '../models/StudentProfile.js';
import { accessibleStudentIds, assertStudentAccess } from '../utils/access.js';
import { ApiError, asyncHandler } from '../utils/http.js';

const populate = (query) =>
  query
    .populate('activityId', 'title coverImage category difficulty estimatedMinutes')
    .populate({ path: 'studentId', populate: { path: 'userId', select: 'name' } })
    .populate('reviewedBy', 'name');

export const listStudentRecommendations = asyncHandler(async (req, res) => {
  await assertStudentAccess(req.user, req.params.studentId);
  const recommendations = await populate(
    Recommendation.find({ studentId: req.params.studentId }).sort({ createdAt: -1 }).limit(50)
  );
  res.json({ recommendations });
});

export const listRecommendations = asyncHandler(async (req, res) => {
  const ids = await accessibleStudentIds(req.user);
  if (!ids.length) return res.json({ recommendations: [] });
  const filter = { studentId: { $in: ids } };
  if (req.query.status) filter.status = req.query.status;
  const recommendations = await populate(
    Recommendation.find(filter).sort({ status: 1, createdAt: -1 }).limit(100)
  );
  res.json({ recommendations });
});

export const reviewRecommendation = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['approved', 'rejected'].includes(status)) {
    throw new ApiError(400, 'Decision must be approved or rejected');
  }
  const recommendation = await Recommendation.findById(req.params.id);
  if (!recommendation) throw new ApiError(404, 'Recommendation not found');

  const profile = await StudentProfile.findById(recommendation.studentId);
  const allowed =
    profile &&
    (req.user.role === 'admin' || String(profile.assignedTeacher) === String(req.user._id));
  if (!allowed) {
    throw new ApiError(403, 'Only the assigned teacher can review this recommendation');
  }
  if (recommendation.status !== 'pending') {
    throw new ApiError(409, 'This recommendation has already been reviewed');
  }

  recommendation.status = status;
  recommendation.reviewedBy = req.user._id;
  recommendation.reviewedAt = new Date();
  await recommendation.save();

  // Approving a practice suggestion updates the learning plan by making sure the activity is assigned.
  if (status === 'approved' && !['observe', 'home_school_gap'].includes(recommendation.recommendationType)) {
    const active = await Assignment.findOne({
      studentId: recommendation.studentId,
      activityId: recommendation.activityId,
      status: 'assigned',
    });
    if (!active) {
      await Assignment.create({
        studentId: recommendation.studentId,
        activityId: recommendation.activityId,
        assignedBy: req.user._id,
      });
    }
  }

  const updated = await populate(Recommendation.findById(recommendation._id));
  res.json({ recommendation: updated });
});
