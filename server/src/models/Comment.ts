import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IComment {
  content: string;
  video: Types.ObjectId;
  author: Types.ObjectId;
  parent: Types.ObjectId | null;
  likes: number;
  replies: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

export interface CommentDocument extends IComment, Document {
  _id: Types.ObjectId;
}

const CommentSchema = new Schema<IComment>(
  {
    content: { type: String, required: true, trim: true, maxlength: 5000 },
    video: { type: Schema.Types.ObjectId, ref: 'Video', required: true, index: true },
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    parent: { type: Schema.Types.ObjectId, ref: 'Comment', default: null },
    likes: { type: Number, default: 0 },
    replies: [{ type: Schema.Types.ObjectId, ref: 'Comment' }],
  },
  { timestamps: true }
);

export const Comment = mongoose.model<IComment>('Comment', CommentSchema);
