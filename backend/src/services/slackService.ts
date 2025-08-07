import { WebClient } from '@slack/web-api';
import axios from 'axios';
import { SlackOAuthResponse, SlackChannel, SlackUser, IUser } from '../types';

export class SlackService {
  private client: WebClient;

  constructor(accessToken?: string) {
    this.client = new WebClient(accessToken);
  }

  // Exchange OAuth code for access token
  static async exchangeOAuthCode(code: string): Promise<SlackOAuthResponse> {
    try {
      const response = await axios.post('https://slack.com/api/oauth.v2.access', null, {
        params: {
          client_id: process.env.SLACK_CLIENT_ID,
          client_secret: process.env.SLACK_CLIENT_SECRET,
          code,
          redirect_uri: process.env.SLACK_REDIRECT_URI
        },
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      });

      if (!response.data.ok) {
        throw new Error(`Slack OAuth error: ${response.data.error}`);
      }

      return response.data;
    } catch (error) {
      console.error('OAuth exchange error:', error);
      throw new Error('Failed to exchange OAuth code');
    }
  }

  // Refresh access token using refresh token
  static async refreshAccessToken(refreshToken: string): Promise<SlackOAuthResponse> {
    try {
      const response = await axios.post('https://slack.com/api/oauth.v2.access', null, {
        params: {
          client_id: process.env.SLACK_CLIENT_ID,
          client_secret: process.env.SLACK_CLIENT_SECRET,
          grant_type: 'refresh_token',
          refresh_token: refreshToken
        }
      });

      if (!response.data.ok) {
        throw new Error(`Token refresh error: ${response.data.error}`);
      }

      return response.data;
    } catch (error) {
      console.error('Token refresh error:', error);
      throw new Error('Failed to refresh access token');
    }
  }

  // Get user's channels
  async getChannels(): Promise<SlackChannel[]> {
    try {
      const [publicChannels, privateChannels, directMessages] = await Promise.all([
        this.client.conversations.list({ types: 'public_channel', limit: 200 }),
        this.client.conversations.list({ types: 'private_channel', limit: 200 }),
        this.client.conversations.list({ types: 'im,mpim', limit: 200 })
      ]);

      const channels: SlackChannel[] = [];

      // Add public channels
      if (publicChannels.channels) {
        channels.push(...publicChannels.channels.map(channel => ({
          id: channel.id!,
          name: channel.name!,
          is_channel: true,
          is_group: false,
          is_im: false,
          is_private: false,
          is_archived: channel.is_archived || false,
          is_member: channel.is_member || false
        })));
      }

      // Add private channels
      if (privateChannels.channels) {
        channels.push(...privateChannels.channels.map(channel => ({
          id: channel.id!,
          name: channel.name!,
          is_channel: false,
          is_group: true,
          is_im: false,
          is_private: true,
          is_archived: channel.is_archived || false,
          is_member: channel.is_member || false
        })));
      }

      // Add direct messages
      if (directMessages.channels) {
        channels.push(...directMessages.channels.map(channel => ({
          id: channel.id!,
          name: channel.name || 'Direct Message',
          is_channel: false,
          is_group: false,
          is_im: true,
          is_private: true,
          is_archived: channel.is_archived || false,
          is_member: true
        })));
      }

      return channels.filter(channel => !channel.is_archived && channel.is_member);
    } catch (error) {
      console.error('Error fetching channels:', error);
      throw new Error('Failed to fetch channels');
    }
  }

  // Send immediate message
  async publishMessage(channelId: string, text: string): Promise<any> {
    try {
      const result = await this.client.chat.postMessage({
        channel: channelId,
        text: text
      });

      if (!result.ok) {
        throw new Error(`Message send error: ${result.error}`);
      }

      return result;
    } catch (error) {
      console.error('Error sending message:', error);
      throw new Error('Failed to send message');
    }
  }

  // Schedule message for future delivery
  async scheduleMessage(channelId: string, text: string, postAt: number): Promise<any> {
    try {
      const result = await this.client.chat.scheduleMessage({
        channel: channelId,
        text: text,
        post_at: postAt
      });

      if (!result.ok) {
        throw new Error(`Schedule message error: ${result.error}`);
      }

      return result;
    } catch (error) {
      console.error('Error scheduling message:', error);
      throw new Error('Failed to schedule message');
    }
  }

  // List scheduled messages
  async listScheduledMessages(oldest?: string, latest?: string): Promise<any> {
    try {
      const result = await this.client.chat.scheduledMessages.list({
        oldest,
        latest
      });

      if (!result.ok) {
        throw new Error(`List scheduled messages error: ${result.error}`);
      }

      return result;
    } catch (error) {
      console.error('Error listing scheduled messages:', error);
      throw new Error('Failed to list scheduled messages');
    }
  }

  // Delete scheduled message
  async deleteScheduledMessage(channelId: string, scheduledMessageId: string): Promise<any> {
    try {
      const result = await this.client.chat.deleteScheduledMessage({
        channel: channelId,
        scheduled_message_id: scheduledMessageId
      });

      if (!result.ok) {
        throw new Error(`Delete scheduled message error: ${result.error}`);
      }

      return result;
    } catch (error) {
      console.error('Error deleting scheduled message:', error);
      throw new Error('Failed to delete scheduled message');
    }
  }

  // Get user info
  async getUserInfo(): Promise<SlackUser> {
    try {
      const result = await this.client.auth.test();

      if (!result.ok) {
        throw new Error(`User info error: ${result.error}`);
      }

      return {
        id: result.user_id!,
        team_id: result.team_id!,
        name: result.user!
      };
    } catch (error) {
      console.error('Error getting user info:', error);
      throw new Error('Failed to get user info');
    }
  }
}

// Helper function to refresh user token if expired
export const refreshUserTokenIfNeeded = async (user: IUser): Promise<IUser> => {
  if (!user.tokenExpiry || new Date() < user.tokenExpiry) {
    return user; // Token is still valid
  }

  if (!user.refreshToken) {
    throw new Error('Access token expired and no refresh token available');
  }

  try {
    const refreshedToken = await SlackService.refreshAccessToken(user.refreshToken);
    
    user.accessToken = refreshedToken.access_token;
    user.tokenExpiry = refreshedToken.expires_in 
      ? new Date(Date.now() + refreshedToken.expires_in * 1000)
      : undefined;
    
    if (refreshedToken.refresh_token) {
      user.refreshToken = refreshedToken.refresh_token;
    }

    await user.save();
    return user;
  } catch (error) {
    console.error('Token refresh failed:', error);
    throw new Error('Failed to refresh access token');
  }
};