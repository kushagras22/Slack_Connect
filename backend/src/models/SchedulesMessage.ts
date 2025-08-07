import mongoose, { Schema } from 'mongoose';
import { IScheduledMessage } from '../types';

const ScheduledMessageSchema: Schema = new Schema({
  userId: {
    type: String,
    required: true,
    ref: 'User'
  },
  channelId: {
    type: String,
    required: true
  },
  channelName: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true,
    maxlength: 4000 
  },
  scheduledFor: {
    type: Date,
    required: true
  },
  slackScheduledMessageId: {
    type: String
  },
  status: {
    type: String,
    enum: ['pending', 'sent', 'cancelled', 'failed'],
    default: 'pending'
  }
}, {
  timestamps: true
}); 

export default mongoose.model<IScheduledMessage>('ScheduledMessage', ScheduledMessageSchema);