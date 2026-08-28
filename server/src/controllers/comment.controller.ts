import { Router, Request, Response, NextFunction } from 'express';
import { Comment } from '../models/Video';
import { Video } from '../models/Video';
import { authRequired } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { commentSchema, updateCommentSchema } from '../utils/validation';
import { NotFoundError, ForbiddenError } from '../utils/errors';

const router = Router();

// Get comments for a video
router.get('/video/:videoId', async (req, res, next) => {
  try {
    const page = parseInt(req.query.page as string || '1', 10);
    const limit = parseInt(req.query.limit as string || '20', 10);
    const skip = (page - 1) * limit;

    const comments = await Comment.find({ video: req.params.videoId, parent: null })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('author', 'name handle avatar')
      .populate({
        path: 'replies',
        options: { populate: { path: 'author', select: 'name handle avatar' } },
      });

    const total = await Comment.countDocuments({ video: req.params.videoId, parent: null });
    res.json({ comments, page, limit, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    next(err);
  }
});

// Add comment
router.post('/video/:videoId', authRequired, validate(commentSchema), async (req, res, next) => {
  try {
    const video = await Video.findById(req.params.videoId);
    if (!video) throw new NotFoundError('Video');

    let parentId = null;
    if (req.body.parent) {
      const parent = await Comment.findById(req.body.parent);
      if (!parent) throw new NotFoundError('Parent comment');
      parentId = parent._id;
    }

    const comment = await Comment.create({
      content: req.body.content,
      video: req.params.videoId,
      author: req.user!.id,
      parent: parentId,
    });

    if (parentId) {
      const parent = await Comment.findById(parentId);
      if (parent) {
        parent.replies.push(comment._id);
        await parent.save();
      }
    }

    const populated = await comment.populate('author', 'name handle avatar');
    res.status(201).json({ comment: populated });
  } catch (err) {
    next(err);
  }
});

// Edit comment
router.put('/:id', authRequired, validate(updateCommentSchema), async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) throw new NotFoundError('Comment');
    if (comment.author.toString() !== req.user!.id) throw new ForbiddenError('Not your comment');

    comment.content = req.body.content;
    await comment.save();

    const populated = await comment.populate('author', 'name handle avatar');
    res.json({ comment: populated });
  } catch (err) {
    next(err);
  }
});

// Delete comment
router.delete('/:id', authRequired, async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) throw new NotFoundError('Comment');
    if (comment.author.toString() !== req.user!.id && comment.video.owner.toString() !== req.user!.id) {
      throw new ForbiddenError('Cannot delete this comment');
    }

    // Remove from parent's replies
    if (comment.parent) {
      const parent = await Comment.findById(comment.parent);
      if (parent) {
        parent.replies = parent.replies.filter(r => r.toString() !== comment._id.toString());
        await parent.save();
      }
    }

    await comment.deleteOne();
    res.json({ message: 'Comment deleted' });
  } catch (err) {
    next(err);
  }
});

// Like comment
router.post('/:id/like', authRequired, async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) throw new NotFoundError('Comment');
    comment.likes += 1;
    await comment.save();
    res.json({ likes: comment.likes });
  } catch (err) {
    next(err);
  }
});

export default router;
