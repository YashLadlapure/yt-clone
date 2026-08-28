import { Router, Request, Response, NextFunction } from 'express';
import { Video } from '../models/Video';
import { Like } from '../models/Like';
import { authRequired } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { likeSchema } from '../utils/validation';
import { NotFoundError } from '../utils/errors';

const router = Router();

// Like / dislike a video
router.post('/:videoId', authRequired, validate(likeSchema), async (req, res, next) => {
  try {
    const video = await Video.findById(req.params.videoId);
    if (!video) throw new NotFoundError('Video');

    const value = req.body.value as 1 | -1;
    const existing = await Like.findOne({ user: req.user!.id, video: req.params.videoId });

    if (existing) {
      if (existing.value === value) {
        // Toggle off
        await existing.deleteOne();
        if (value === 1) video.likes -= 1;
        else video.dislikes -= 1;
        await video.save();
        return res.json({ liked: null, likes: video.likes, dislikes: video.dislikes });
      }
      // Switch
      if (existing.value === 1) video.likes -= 1;
      else video.dislikes -= 1;
      existing.value = value;
      await existing.save();
      if (value === 1) video.likes += 1;
      else video.dislikes += 1;
      await video.save();
    } else {
      await Like.create({ user: req.user!.id, video: req.params.videoId, value });
      if (value === 1) video.likes += 1;
      else video.dislikes += 1;
      await video.save();
    }

    res.json({ liked: value, likes: video.likes, dislikes: video.dislikes });
  } catch (err) {
    next(err);
  }
});

// Get my like status for a video
router.get('/my/:videoId', authRequired, async (req, res, next) => {
  try {
    const like = await Like.findOne({ user: req.user!.id, video: req.params.videoId });
    res.json({ liked: like ? like.value : null });
  } catch (err) {
    next(err);
  }
});

export default router;
