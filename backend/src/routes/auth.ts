import { Router, Request, Response } from 'express';
import User from '../models/User';
import { SlackService } from '../services/slackService';
import { generateAuthToken } from '../middleware/auth';

const router = Router();

// Initiate Slack OAuth flow
router.get('/slack', (req: Request, res: Response) => {
  const scopes = 'chat:write,channels:read,groups:read,im:read,mpim:read';
  const slackAuthUrl = `https://slack.com/oauth/v2/authorize?client_id=${process.env.SLACK_CLIENT_ID}&scope=${scopes}&redirect_uri=${process.env.SLACK_REDIRECT_URI}&response_type=code`;
  
  res.redirect(slackAuthUrl);
});

// Handle Slack OAuth callback
router.get('/slack/callback', async (req: Request, res: Response) => {
  try {
    const { code, error } = req.query;

    if (error) {
      return res.redirect(`${process.env.FRONTEND_URL}/auth/error?error=${error}`);
    }

    if (!code) {
      return res.redirect(`${process.env.FRONTEND_URL}/auth/error?error=no_code`);
    }

    // Exchange code for access token
    const oauthResponse = await SlackService.exchangeOAuthCode(code as string);

    // Get user info using the access token
    const slackService = new SlackService(oauthResponse.access_token);
    const userInfo = await slackService.getUserInfo();

    // Save or update user in database
    let user = await User.findOne({ 
      slackUserId: userInfo.id,
      slackTeamId: oauthResponse.team.id 
    });

    if (user) {
      // Update existing user
      user.accessToken = oauthResponse.access_token;
      user.refreshToken = oauthResponse.refresh_token;
      user.tokenExpiry = oauthResponse.expires_in 
        ? new Date(Date.now() + oauthResponse.expires_in * 1000)
        : undefined;
      user.lastActive = new Date();
      user.teamName = oauthResponse.team.name;
      user.userName = userInfo.name;
    } else {
      // Create new user
      user = new User({
        slackUserId: userInfo.id,
        slackTeamId: oauthResponse.team.id,
        accessToken: oauthResponse.access_token,
        refreshToken: oauthResponse.refresh_token,
        tokenExpiry: oauthResponse.expires_in 
          ? new Date(Date.now() + oauthResponse.expires_in * 1000)
          : undefined,
        teamName: oauthResponse.team.name,
        userName: userInfo.name
      });
    }

    await user.save();

    // Generate JWT token
    const authToken = generateAuthToken(user._id.toString());

    // Redirect to frontend with token
    res.redirect(`${process.env.FRONTEND_URL}/auth/success?token=${authToken}`);
  } catch (error) {
    console.error('OAuth callback error:', error);
    res.redirect(`${process.env.FRONTEND_URL}/auth/error?error=oauth_failed`);
  }
});

// Logout
router.post('/logout', (req: Request, res: Response) => {
  // Since we're using JWTs, logout is handled client-side by removing the token
  res.json({ message: 'Logged out successfully' });
});

export default router;