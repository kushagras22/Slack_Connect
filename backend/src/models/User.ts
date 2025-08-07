import mongoose, { Schema } from 'mongoose';
import { IUser } from '../types';

const UserSchema: Schema = new Schema({
  slackUserId: {
    type: String,
    required: true,
    unique: true
  },
  slackTeamId: {
    type: String,
    required: true
  },
  accessToken: {
    type: String,
    required: true
  },
  refreshToken: {
    type: String
  },
  tokenExpiry: {
    type: Date
  },
  connectedAt: {
    type: Date,
    default: Date.now
  },
  lastActive: {
    type: Date,
    default: Date.now
  },
  teamName: {
    type: String
  },
  userName: {
    type: String
  }
}, {
  timestamps: true
});


UserSchema.index({ slackUserId: 1, slackTeamId: 1 });
UserSchema.index({ tokenExpiry: 1 });

export default mongoose.model<IUser>('User', UserSchema);