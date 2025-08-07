import ScheduledMessage  from '../models/SchedulesMessage';
import User from '../models/User';
import { SlackService, refreshUserTokenIfNeeded } from './slackService';

export const processScheduledMessages = async (): Promise<void> => {
  try {
    // Find messages that should be sent now
    const messagesToSend = await ScheduledMessage.find({
      status: 'pending',
      scheduledFor: { $lte: new Date() }
    });

    console.log(`Processing ${messagesToSend.length} scheduled messages`);

    for (const message of messagesToSend) {
      try {
        // Get user and refresh token if needed
        const user = await User.findOne({ slackUserId: message.userId });
        if (!user) {
          console.error(`User not found for message ${message._id}`);
          message.status = 'failed';
          await message.save();
          continue;
        }

        const refreshedUser = await refreshUserTokenIfNeeded(user);
        const slackService = new SlackService(refreshedUser.accessToken);

        // Send the message immediately (since it was scheduled for now)
        await slackService.publishMessage(message.channelId, message.message);

        // Updating message status
        message.status = 'sent';
        await message.save();

        console.log(`Successfully sent scheduled message ${message._id}`);
      } catch (error) {
        console.error(`Failed to send scheduled message ${message._id}:`, error);
        message.status = 'failed';
        await message.save();
      }
    }
  } catch (error) {
    console.error('Error processing scheduled messages:', error);
  }
};

export const createScheduledMessage = async (
  userId: string,
  channelId: string,
  channelName: string,
  message: string,
  scheduledFor: Date
): Promise<any> => {
  try {
    // Creating database record
    const scheduledMessage = new ScheduledMessage({
      userId,
      channelId,
      channelName,
      message,
      scheduledFor,
      status: 'pending'
    });

    await scheduledMessage.save();
    return scheduledMessage;
  } catch (error) {
    console.error('Error creating scheduled message:', error);
    throw new Error('Failed to create scheduled message');
  }
};