import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IVideo {
  title: string;
  description: string;
  tags: string[];
  thumbnail: string;
  hlsPath: string | null;
  originalPath: string;
  duration: number;
  status: 'processing' | 'ready' | 'failed';
  views: number;
  likes: number;
  dislikes: number;
  owner: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface VideoDocument extends IVideo, Document {
  _id: Types.ObjectId;
}

const VideoSchema = new Schema<IVideo>(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, default: '', maxlength: 5000 },
    tags: { type: [String], default: [], index: true },
    thumbnail: { type: String, required: true },
    hlsPath: { type: String, default: null },
    originalPath: { type: String, required: true },
    duration: { type: Number, default: 0 },
    status: { type: String, enum: ['processing', 'ready', 'failed'], default: 'processing' },
    views: { type: Number, default: 0 },
    likes: { type: Number, default: 0 },
    dislikes: { type: Number, default: 0 },
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

VideoSchema.index({ title: 'text', description: 'text', tags: 'text' });
VideoSchema.index({ createdAt: -1, views: -1 });

export const Video = mongoose.model<IVideo>('Video', VideoSchema);
