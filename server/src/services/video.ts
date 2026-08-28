import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import ffmpeg from 'fluent-ffmpeg';
import { Video } from '../models/Video';
import { storage } from './storage';
import { NotFoundError, ValidationError } from '../utils/errors';
import { config } from '../config/env';
import type { VideoUploadInput } from '../utils/validation';
import { Video as VideoModel } from '../models/Video';

interface FfmpegInfo {
  duration: number;
  width: number;
  height: number;
}

export async function probeVideo(filePath: string): Promise<FfmpegInfo> {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(filePath, (err, data) => {
      if (err) return reject(err);
      const video = data.streams.find((s: any) => s.codec_type === 'video');
      resolve({
        duration: Math.round(data.format.duration * 1000) / 1000,
        width: video?.width || 0,
        height: video?.height || 0,
      });
    });
  });
}

export async function processVideo(originalPath: string, videoId: string): Promise<void> {
  const fullOriginal = path.join(config.upload.dir, originalPath);
  const hlsDir = path.join(config.upload.dir, `hls/${videoId}`);
  const thumbDir = path.join(config.upload.dir, `thumbnails/${videoId}`);

  const info = await probeVideo(fullOriginal);
  const video = await VideoModel.findById(videoId);
  if (!video) return;

  // Generate HLS
  const hlsCommand = ffmpeg(fullOriginal)
    .outputOptions([
      '-c:v libx264',
      '-preset fast',
      '-profile:v baseline',
      '-level 3.1',
      '-g 30',
      '-keyint_min 30',
      '-sc_threshold 0',
      '-c:a aac',
      '-b:a 128k',
      '-ar 44100',
      '-f hls',
      '-hls_time 6',
      '-hls_list_size 0',
      '-hls_flags independent_segments+split_by_time',
      `-hls_playlist_type vod`,
    ])
    .output(path.join(hlsDir, 'master.m3u8'));

  await new Promise<void>((resolve, reject) => {
    hlsCommand.on('end', () => resolve()).on('error', reject).run();
  });

  // Generate thumbnails at 3s, 8s, 15s, 30s
  const marks = [3, 8, 15, 30].filter(m => m < info.duration);
  for (const mark of marks) {
    await new Promise<void>((resolve, reject) => {
      ffmpeg(fullOriginal)
        .screenshots({ count: 1, filepath: path.join(thumbDir, `thumb_${mark}.jpg`}, timelapse: `${mark}s` })
        .on('end', () => resolve())
        .on('error', reject)
        .run();
    });
  }

  // Set primary thumbnail
  const primaryThumb = marks.length > 0 ? `thumbnails/${videoId}/thumb_${marks[0]}.jpg` : '';
  video.hlsPath = storage.getPublicPath(`hls/${videoId}/master.m3u8`);
  if (primaryThumb) video.thumbnail = storage.getPublicPath(primaryThumb);
  video.duration = info.duration;
  video.status = 'ready';
  await video.save();
}

export async function uploadVideo(userId: string, input: VideoUploadInput, originalPath: string) {
  const video = await VideoModel.create({
    ...input,
    owner: userId,
    originalPath,
    thumbnail: '',
  });

  // Kick off processing async
  processVideo(originalPath, video._id.toString()).catch(err => {
    console.error(`[FFMPEG] Processing failed for ${video._id}:`, err);
    VideoModel.findByIdAndUpdate(video._id, { status: 'failed' }).catch(() => {});
  });

  return video;
}

export async function incrementViews(videoId: string) {
  await VideoModel.findByIdAndUpdate(videoId, { $inc: { views: 1 } });
}
