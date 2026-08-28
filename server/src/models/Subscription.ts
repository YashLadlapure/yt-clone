import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ISubscription {
  subscriber: Types.ObjectId;
  channel: Types.ObjectId;
  createdAt: Date;
}

export interface SubscriptionDocument extends ISubscription, Document {
  _id: Types.ObjectId;
}

const SubscriptionSchema = new Schema<ISubscription>(
  {
    subscriber: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    channel: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

SubscriptionSchema.index({ subscriber: 1, channel: 1 }, { unique: true });
SubscriptionSchema.index({ channel: -1 });

export const Subscription = mongoose.model<ISubscription>('Subscription', SubscriptionSchema);
