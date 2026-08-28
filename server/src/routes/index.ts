import { Router } from 'express';
import authRoutes from '../controllers/auth.controller';
import videoRoutes from '../controllers/video.controller';
import channelRoutes from '../controllers/channel.controller';
import commentRoutes from '../controllers/comment.controller';
import likeRoutes from '../controllers/like.controller';
import userRoutes from '../controllers/user.controller';

const router = Router();

router.use('/auth', authRoutes);
router.use('/videos', videoRoutes);
router.use('/channels', channelRoutes);
router.use('/comments', commentRoutes);
router.use('/likes', likeRoutes);
router.use('/users', userRoutes);

export default router;
