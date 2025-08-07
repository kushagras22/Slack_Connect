export interface User {
    id: string;
    slackUserId: string;
    slackTeamId: string;
    teamName?: string;
    userName?: string;
    connectedAt: string;
    lastActive: string;
    isTokenValid: boolean;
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
  
  export interface ScheduledMessage {
    id: string;
    channelId: string;
    channelName: string;
    message: string;
    scheduledFor: string;
    status: 'pending' | 'sent' | 'cancelled' | 'failed';
    createdAt: string;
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
  
  export interface ApiResponse<T> {
    success?: boolean;
    message?: string;
    error?: string;
    data?: T;
  }