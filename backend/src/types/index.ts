import { Document } from 'mongoose';
import { Request } from 'express';

export interface IUser extends Document {
  slackUserId: string;
  slackTeamId: string;
  accessToken: string;
  refreshToken?: string;
  tokenExpiry?: Date;
  connectedAt: Date;
  lastActive: Date;
  teamName?: string;
  userName?: string;
}

export interface IScheduledMessage extends Document {
  userId: string;
  channelId: string;
  channelName: string;
  message: string;
  scheduledFor: Date;
  slackScheduledMessageId?: string;
  status: 'pending' | 'sent' | 'cancelled' | 'failed';
  createdAt: Date;
  updatedAt: Date;
}

export interface SlackOAuthResponse {
  ok: boolean;
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  scope: string;
  team: {
    id: string;
    name: string;
  };
  authed_user: {
    id: string;
    scope: string;
    access_token: string;
    token_type: string;
  };
}

export interface SlackChannel {
  id: string;
  name: string;
  is_channel: boolean;
  is_group: boolean;
  is_im: boolean;
  is_private: boolean;
  is_archived: boolean;
  is_member: boolean;
}

export interface SlackUser {
  id: string;
  team_id: string;
  name: string;
  real_name?: string;
}

export interface SendMessageRequest {
  channelId: string;
  message: string;
}

export interface ScheduleMessageRequest {
  channelId: string;
  channelName: string;
  message: string;
  scheduledFor: string; 
}

export interface AuthenticatedRequest extends Request {
  user?: IUser;
}