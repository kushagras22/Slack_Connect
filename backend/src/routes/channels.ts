import { Router, Response } from 'express';
import { authenticateUser } from '../middleware/auth';
import { AuthenticatedRequest } from '../types';
import { SlackService, refreshUserTokenIfNeeded } from '../services/slackService';

const router = Router();

// Get user's Slack channels
router.get('/', authenticateUser, async (req: AuthenticatedRequest, res: Response) => {
  try {
    // Refresh token if needed
    const user = await refreshUserTokenIfNeeded(req.user!);
    const slackService = new SlackService(user.accessToken);

    // Fetch channels
    const channels = await slackService.getChannels();

    // Sort channels by name
    const sortedChannels = channels.sort((a: any, b: any) => {
      // Prioritize regular channels, then groups, then DMs
      if (a.is_channel && !b.is_channel) return -1;
      if (!a.is_channel && b.is_channel) return 1;
      if (a.is_group && !b.is_group) return -1;
      if (!a.is_group && b.is_group) return 1;
      return a.name.localeCompare(b.name);
    });

    res.json(sortedChannels);
  } catch (error) {
    console.error('Get channels error:', error);
    res.status(500).json({ error: 'Failed to fetch channels' });
  }
});

export default router;