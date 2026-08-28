import { Router, Request, Response, NextFunction } from 'express';
import { User } from '../models/User';
import { Subscription } from '../models/Subscription';
import { Video } from '../models/Video';
import { authRequired } from '../middleware/auth';
import { NotFoundError, ConflictError } from '../utils/errors';

const router = Router();

// Get channel by handle
router.get('/:handle', async (req, res, next) => {
  try {
    const user = await User.findOne({ handle: req.params.handle }).select('-password -refreshToken');
    if (!user) throw new NotFoundError('Channel');

    const [subCount, videoCount] = await Promise.all([
      Subscription.countDocuments({ channel: user._id }),
      Video.countDocuments({ owner: user._id, status: 'ready' }),
    ]);

    res.json({
      channel: user,
      stats: { subscribers: subCount, videos: videoCount },
    });
  } catch (err) {
    next(err);
  }
});

// Subscribe
router.post('/:handle/subscribe', authRequired, async (req, res, next) => {
  try {
    const channel = await User.findOne({ handle: req.params.handle });
    if (!channel) throw new NotFoundError('Channel');
    if (channel._id.toString() === req.user!.id) throw new ConflictError('Cannot subscribe to yourself');

    const existing = await Subscription.findOne({ subscriber: req.user!.id, channel: channel._id });
    if (existing) throw new ConflictError('Already subscribed');

    await Subscription.create({ subscriber: req.user!.id, channel: channel._id });
    res.status(201).json({ message: 'Subscribed' });
  } catch (err) {
    next(err);
  }
});

// Unsubscribe
router.post('/:handle/unsubscribe', authRequired, async (req, res, next) => {
  try {
    const channel = await User.findOne({ handle: req.params.handle });
    if (!channel) throw new NotFoundError('Channel');

    const deleted = await Subscription.deleteOne({ subscriber: req.user!.id, channel: channel._id });
    if (deleted.deletedCount === 0) throw new NotFoundError('Subscription');

    res.json({ message: 'Unsubscribed' });
  } catch (err) {
    next(err);
  }
});

// Check subscription status
router.get('/:handle/subscribed', authRequired, async (req, res, next) => {
  try {
    const channel = await User.findOne({ handle: req.params.handle });
    if (!channel) throw new NotFoundError('Channel');

    const sub = await Subscription.findOne({ subscriber: req.user!.id, channel: channel._id });
    res.json({ subscribed: !!sub });
  } catch (err) {
    next(err);
  }
});

// List my subscriptions
router.get('/my', authRequired, async (req, res, next) => {
  try {
    const subs = await Subscription.find({ subscriber: req.user!.id })
      .populate('channel', 'name handle avatar bio');
    res.json({ subscriptions: subs });
  } catch (err) {
    next(err);
  }
});

export default router;
