import axios, { AxiosInstance, AxiosError } from 'axios';
import { User, SlackChannel, ScheduledMessage, SendMessageRequest, ScheduleMessageRequest } from '../types/index';

class ApiService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Response interceptor to handle errors
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          // Token expired or invalid
          localStorage.removeItem('auth_token');
          this.setAuthToken(null);
          window.location.href = '/';
        }
        return Promise.reject(error);
      }
    );
  }

  setAuthToken(token: string | null) {
    if (token) {
      this.client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete this.client.defaults.headers.common['Authorization'];
    }
  }

  // Auth methods
  async getUserProfile(): Promise<User> {
    const response = await this.client.get('/user/profile');
    return response.data;
  }

  async logout(): Promise<void> {
    await this.client.post('/auth/logout');
  }

  // Channel methods
  async getChannels(): Promise<SlackChannel[]> {
    const response = await this.client.get('/channels');
    return response.data;
  }

  // Message methods
  async sendMessage(data: SendMessageRequest): Promise<any> {
    const response = await this.client.post('/messages/send', data);
    return response.data;
  }

  async scheduleMessage(data: ScheduleMessageRequest): Promise<any> {
    const response = await this.client.post('/messages/schedule', data);
    return response.data;
  }

  async getScheduledMessages(): Promise<ScheduledMessage[]> {
    const response = await this.client.get('/messages/scheduled');
    return response.data;
  }

  async cancelScheduledMessage(messageId: string): Promise<any> {
    const response = await this.client.delete(`/messages/scheduled/${messageId}`);
    return response.data;
  }

  // Helper method for error handling
  handleError(error: any): string {
    if (error.response?.data?.error) {
      return error.response.data.error;
    }
    if (error.message) {
      return error.message;
    }
    return 'An unexpected error occurred';
  }
}

export const apiService = new ApiService();