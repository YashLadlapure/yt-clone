import { Router, Request, Response, NextFunction } from 'express';
import { User } from '../models/User';
import { Video } from '../models/Video';
import { authRequired } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { updateProfileSchema, paginationSchema } from '../utils/validation';
import { NotFoundError, ForbiddenError } from '../utils/errors';

const router = Router();

// Get current user profile
router.get('/me', authRequired, async (req, res, next) => {
  try {
    const user = await User.findById(req.user!.id).select('-password -refreshToken');
    if (!user) throw new NotFoundError('User');
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

// Update current user profile
router.put('/me', authRequired, validate(updateProfileSchema), async (req, res, next) => {
  try {
    const user = await User.findById(req.user!.id);
    if (!user) throw new NotFoundError('User');

    if (req.body.name) user.name = req.body.name;
    if (req.body.bio !== undefined) user.bio = req.body.bio;
    if (req.body.avatar !== undefined) user.avatar = req.body.avatar;
    if (req.body.banner !== undefined) user.banner = req.body.banner;

    await user.save();
    const updated = await User.findById(user._id).select('-password -refreshToken');
    res.json({ user: updated });
  } catch (err) {
    next(err);
  }
});

// Get my videos
router.get('/me/videos', authRequired, validate(paginationSchema, 'query'), async (req, res, next) => {
  try {
    const { page, limit } = req.query as any;
    const skip = (page - 1) * limit;
    const videos = await Video.find({ owner: req.user!.id }).sort({ createdAt: -1 }).skip(skip).limit(limit);
    const total = await Video.countDocuments({ owner: req.user!.id });
    res.json({ videos, page, limit, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    next(err);
  }
});

// Delete my video
router.delete('/me/videos/:videoId', authRequired, async (req, res, next) => {
  try {
    const video = await Video.findById(req.params.videoId);
    if (!video) throw new NotFoundError('Video');
    if (video.owner.toString() !== req.user!.id) throw new ForbiddenError('Not your video');
    await video.deleteOne();
    res.json({ message: 'Video deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
