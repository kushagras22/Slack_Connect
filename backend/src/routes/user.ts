import { Router, Response } from 'express';
import { authenticateUser } from '../middleware/auth';
import { AuthenticatedRequest } from '../types';

const router = Router();

// Get user profile and connection status
router.get('/profile', authenticateUser, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;

    res.json({
      id: user._id,
      slackUserId: user.slackUserId,
      slackTeamId: user.slackTeamId,
      teamName: user.teamName,
      userName: user.userName,
      connectedAt: user.connectedAt,
      lastActive: user.lastActive,
      isTokenValid: !user.tokenExpiry || new Date() < user.tokenExpiry
    });
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({ error: 'Failed to get user profile' });
  }
});

export default router;