import { Router, Response } from 'express';
import { authenticateUser } from '../middleware/auth';
import { AuthenticatedRequest, SendMessageRequest, ScheduleMessageRequest } from '../types';
import { SlackService, refreshUserTokenIfNeeded } from '../services/slackService';
import { createScheduledMessage } from '../services/scheduleMessageService';
import ScheduledMessage from '../models/SchedulesMessage';

const router = Router();

// Send immediate message
router.post('/send', authenticateUser, async (req: AuthenticatedRequest, res: any) => {
  try {
    const { channelId, message }: SendMessageRequest = req.body;

    if (!channelId || !message) {
      return res.status(400).json({ error: 'Channel ID and message are required' });
    }

    if (message.length > 4000) {
      return res.status(400).json({ error: 'Message too long. Maximum 4000 characters.' });
    }

    // Refresh token if needed
    const user = await refreshUserTokenIfNeeded(req.user!);
    const slackService = new SlackService(user.accessToken);

    // Send message
    const result = await slackService.publishMessage(channelId, message);

    res.json({
      success: true,
      message: 'Message sent successfully',
      messageTs: result.ts,
      channel: result.channel
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

// Schedule message
router.post('/schedule', authenticateUser, async (req: AuthenticatedRequest, res: any) => {
  try {
    const { channelId, channelName, message, scheduledFor }: ScheduleMessageRequest = req.body;

    if (!channelId || !channelName || !message || !scheduledFor) {
      return res.status(400).json({ 
        error: 'Channel ID, channel name, message, and scheduled time are required' 
      });
    }

    const scheduledDate = new Date(scheduledFor);
    
    if (scheduledDate <= new Date()) {
      return res.status(400).json({ error: 'Scheduled time must be in the future' });
    }

    if (message.length > 4000) {
      return res.status(400).json({ error: 'Message too long. Maximum 4000 characters.' });
    }

    // Create scheduled message in database
    const scheduledMessage = await createScheduledMessage(
      req.user!.slackUserId,
      channelId,
      channelName,
      message,
      scheduledDate
    );

    res.json({
      success: true,
      message: 'Message scheduled successfully',
      scheduledMessage: {
        id: scheduledMessage._id,
        channelId: scheduledMessage.channelId,
        channelName: scheduledMessage.channelName,
        message: scheduledMessage.message,
        scheduledFor: scheduledMessage.scheduledFor,
        status: scheduledMessage.status
      }
    });
  } catch (error) {
    console.error('Schedule message error:', error);
    res.status(500).json({ error: 'Failed to schedule message' });
  }
});

// Get scheduled messages
router.get('/scheduled', authenticateUser, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const messages = await ScheduledMessage.find({
      userId: req.user!.slackUserId,
      status: { $in: ['pending', 'sent'] }
    }).sort({ scheduledFor: 1 });

    const formattedMessages = messages.map(msg => ({
      id: msg._id,
      channelId: msg.channelId,
      channelName: msg.channelName,
      message: msg.message,
      scheduledFor: msg.scheduledFor,
      status: msg.status,
      createdAt: msg.createdAt
    }));

    res.json(formattedMessages);
  } catch (error) {
    console.error('Get scheduled messages error:', error);
    res.status(500).json({ error: 'Failed to get scheduled messages' });
  }
});

// Cancel scheduled message
router.delete('/scheduled/:id', authenticateUser, async (req: AuthenticatedRequest, res : any) => {
  try {
    const messageId = req.params.id;

    const scheduledMessage = await ScheduledMessage.findOne({
      _id: messageId,
      userId: req.user!.slackUserId,
      status: 'pending'
    });

    if (!scheduledMessage) {
      return res.status(404).json({ error: 'Scheduled message not found or cannot be cancelled' });
    }

    // Update status to cancelled
    scheduledMessage.status = 'cancelled';
    await scheduledMessage.save();

    res.json({
      success: true,
      message: 'Scheduled message cancelled successfully'
    });
  } catch (error) {
    console.error('Cancel scheduled message error:', error);
    res.status(500).json({ error: 'Failed to cancel scheduled message' });
  }
});

export default router;