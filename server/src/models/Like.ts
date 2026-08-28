import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ILike {
  user: Types.ObjectId;
  video: Types.ObjectId;
  value: 1 | -1;
  createdAt: Date;
}

export interface LikeDocument extends ILike, Document {
  _id: Types.ObjectId;
}

const LikeSchema = new Schema<ILike>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    video: { type: Schema.Types.ObjectId, ref: 'Video', required: true },
    value: { type: Number, enum: [1, -1], required: true },
  },
  { timestamps: true }
);

LikeSchema.index({ user: 1, video: 1 }, { unique: true });

export const Like = mongoose.model<ILike>('Like', LikeSchema);
