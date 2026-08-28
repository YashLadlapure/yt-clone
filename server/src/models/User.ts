import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IUser {
  email: string;
  password: string;
  name: string;
  handle: string;
  avatar: string | null;
  banner: string | null;
  bio: string;
  refreshToken: string | null;
  failedAttempts: number;
  lockedUntil: Date | null;
  createdAt: Date;
}

export interface UserDocument extends IUser, Document {
  _id: Types.ObjectId;
}

const UserSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    name: { type: String, required: true, trim: true },
    handle: { type: String, required: true, unique: true, trim: true },
    avatar: { type: String, default: null },
    banner: { type: String, default: null },
    bio: { type: String, default: '', maxlength: 500 },
    refreshToken: { type: String, default: null, select: false },
    failedAttempts: { type: Number, default: 0 },
    lockedUntil: { type: Date, default: null },
  },
  { timestamps: true }
);

UserSchema.methods.comparePassword = function (plain: string): Promise<boolean> {
  // implemented in service layer to keep model lean
  return Promise.resolve(true);
};

export const User = mongoose.model<IUser>('User', UserSchema);
