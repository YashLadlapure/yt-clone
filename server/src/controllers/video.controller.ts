import { Router, Request, Response, NextFunction } from 'express';
import { Video } from '../models/Video';
import { User } from '../models/User';
import { authRequired, authOptional } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { searchSchema, paginationSchema } from '../utils/validation';
import { NotFoundError } from '../utils/errors';
import { incrementViews } from '../services/video';

const router = Router();

// Home feed - popularity + recency
router.get('/home', authOptional, async (req, res, next) => {
  try {
    const page = parseInt(req.query.page as string || '1', 10);
    const limit = parseInt(req.query.limit as string || '20', 10);
    const skip = (page - 1) * limit;

    const videos = await Video.find({ status: 'ready' })
      .sort({ views: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('owner', 'name handle avatar');

    const total = await Video.countDocuments({ status: 'ready' });
    res.json({ videos, page, limit, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    next(err);
  }
});

// Subscriptions feed
router.get('/subscriptions', authRequired, async (req, res, next) => {
  try {
    const { default: Subscription } = await import('../models/Subscription');
    const page = parseInt(req.query.page as string || '1', 10);
    const limit = parseInt(req.query.limit as string || '20', 10);
    const skip = (page - 1) * limit;

    const subs = await Subscription.find({ subscriber: req.user!.id }).select('channel');
    const channelIds = subs.map(s => s.channel);

    const videos = await Video.find({ status: 'ready', owner: { $in: channelIds } })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('owner', 'name handle avatar');

    const total = await Video.countDocuments({ status: 'ready', owner: { $in: channelIds } });
    res.json({ videos, page, limit, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    next(err);
  }
});

// Search
router.get('/search', validate(searchSchema, 'query'), async (req, res, next) => {
  try {
    const { q, page, limit } = req.query as any;
    const skip = (page - 1) * limit;

    const [videos, channels] = await Promise.all([
      Video.find({ $text: { $search: q }, status: 'ready' })
        .sort({ score: { $meta: 'textScore' }, views: -1 })
        .skip(skip)
        .limit(limit)
        .populate('owner', 'name handle avatar'),
      User.find({ $text: { $search: q } }).select('name handle avatar').limit(5),
    ]);

    res.json({ videos, channels, page, limit });
  } catch (err) {
    next(err);
  }
});

// Get single video
router.get('/:id', authOptional, async (req, res, next) => {
  try {
    const video = await Video.findById(req.params.id).populate('owner', 'name handle avatar bio createdAt');
    if (!video) throw new NotFoundError('Video');

    if (req.user) {
      incrementViews(video._id.toString());
    }

    // Related videos (same tags or same channel, excluding self)
    const related = await Video.find({
      _id: { $ne: video._id },
      $or: [{ tags: { $in: video.tags } }, { owner: video.owner }],
      status: 'ready',
    })
      .sort({ views: -1, createdAt: -1 })
      .limit(10)
      .populate('owner', 'name handle avatar');

    res.json({ video, related });
  } catch (err) {
    next(err);
  }
});

// Channel videos
router.get('/channel/:handle/videos', validate(paginationSchema, 'query'), async (req, res, next) => {
  try {
    const { page, limit } = req.query as any;
    const skip = (page - 1) * limit;

    const channel = await User.findOne({ handle: req.params.handle });
    if (!channel) throw new NotFoundError('Channel');

    const videos = await Video.find({ owner: channel._id, status: 'ready' })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Video.countDocuments({ owner: channel._id, status: 'ready' });
    res.json({ videos, page, limit, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    next(err);
  }
});

export default router;
