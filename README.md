# Slack Connect

A full-stack application that allows users to schedule and send messages to Slack channels using OAuth2.0 authentication and automated message scheduling.

## Features

- **Slack OAuth2.0 Integration**: Secure authentication using Slack's OAuth 2.0 flow
- **Message Scheduling**: Schedule messages to be sent at specific times
- **Channel Management**: View and select from available Slack channels
- **Real-time Processing**: Automated message delivery using cron jobs
- **Token Management**: Automatic token refresh and secure storage
- **Modern UI**: Built with React, TypeScript, and Tailwind CSS

## Architecture Overview

### Frontend (React + TypeScript + Vite)
- **Authentication Flow**: JWT-based authentication with automatic token management
- **State Management**: React Context for global auth state
- **Routing**: React Router for navigation between components
- **Styling**: Tailwind CSS for modern, responsive design
- **API Integration**: Axios for HTTP requests with automatic auth token injection

### Backend (Node.js + Express + TypeScript)
- **OAuth Flow**: Handles Slack OAuth 2.0 authentication with code exchange
- **Token Management**: Automatic refresh of expired Slack access tokens
- **Scheduled Tasks**: Node-cron for processing scheduled messages every minute
- **Database**: MongoDB with Mongoose ODM for data persistence
- **Security**: Helmet, CORS, rate limiting, and JWT validation
- **Error Handling**: Centralized error handling middleware

### Key Components

#### OAuth & Token Management
- **Slack OAuth Flow**: Users authenticate through Slack's OAuth endpoint
- **Token Storage**: Access and refresh tokens stored securely in MongoDB
- **Automatic Refresh**: Tokens are refreshed before expiration
- **JWT Authentication**: Custom JWT tokens for frontend-backend communication

#### Scheduled Task Handling
- **Cron Jobs**: Background processing every minute to check for scheduled messages
- **Message Queue**: Database-based queue for pending scheduled messages
- **Error Recovery**: Failed messages are marked and can be retried
- **Status Tracking**: Messages tracked through pending → sent/failed states

## Prerequisites

- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **MongoDB** (local installation or MongoDB Atlas)
- **Slack App** with OAuth permissions

## 🔧 Setup Instructions

### 1. Clone the Repository

```bash
git clone https://github.com/kushagras22/Slack_Connect
cd Connect
```

### 2. Slack App Configuration

1. Go to [Slack API Apps](https://api.slack.com/apps)
2. Click "Create New App" → "From scratch"
3. Name your app and select your workspace
4. Navigate to "OAuth & Permissions" in the sidebar
5. Add the following OAuth Scopes:
   - `chat:write` - Send messages to channels
   - `channels:read` - View basic channel info
   - `im:read` - View direct messages
   - `mpim:read` - View group direct messages
6. Set Redirect URLs:
   - Add `http://localhost:3001/api/auth/slack/callback` for development
7. Copy your **Client ID** and **Client Secret**

### 3. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory:

```env
# Server Configuration
PORT=3001
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/slack-connect

# Slack Configuration
SLACK_CLIENT_ID=your_slack_client_id
SLACK_CLIENT_SECRET=your_slack_client_secret
SLACK_REDIRECT_URI=http://localhost:3001/api/auth/slack/callback

# Frontend URL
FRONTEND_URL=http://localhost:5173

# JWT Secret (generate a secure random string)
JWT_SECRET=your_jwt_secret_key_here
```

### 4. Frontend Setup

```bash
cd frontend
npm install
```

Create a `.env` file in the frontend directory:

```env
VITE_API_BASE_URL=http://localhost:3001/api
```

### 5. Database Setup

Ensure MongoDB is running locally or update the `MONGODB_URI` in your backend `.env` file to point to your MongoDB instance.

### 6. Running the Application

#### Start the Backend Server

```bash
cd backend
npm run dev
```

The backend will start on `http://localhost:3001`

#### Start the Frontend Development Server

```bash
cd frontend
npm run dev
```

The frontend will start on `http://localhost:5173`

### 7. Access the Application

1. Open your browser and navigate to `http://localhost:5173`
2. Click "Connect with Slack" to begin the OAuth flow
3. Authorize the application in Slack
4. You'll be redirected back to the dashboard

## Development Workflow

### Backend Development
- **Hot Reload**: Uses `tsx watch` for automatic TypeScript compilation
- **API Testing**: Test endpoints using tools like Postman or curl
- **Database**: MongoDB Compass for database management

### Frontend Development
- **Hot Reload**: Vite provides fast refresh for React components
- **TypeScript**: Full type safety with strict configuration
- **Styling**: Tailwind CSS with utility-first approach

## Project Structure

```
Connect/
├── backend/
│   ├── src/
│   │   ├── middleware/     # Auth, error handling
│   │   ├── models/         # MongoDB schemas
│   │   ├── routes/         # API endpoints
│   │   ├── services/       # Business logic
│   │   ├── types/          # TypeScript interfaces
│   │   └── server.ts       # Main server file
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── services/       # API service layer
│   │   ├── types/          # TypeScript interfaces
│   │   └── App.tsx         # Main app component
│   ├── package.json
│   └── vite.config.ts
└── README.md
```

## Security Features

- **OAuth 2.0**: Secure authentication through Slack
- **JWT Tokens**: Stateless authentication for API requests
- **Token Refresh**: Automatic handling of expired tokens
- **Rate Limiting**: Protection against abuse
- **CORS**: Configured for secure cross-origin requests
- **Helmet**: Security headers for Express

## Deployment

### Backend Deployment
1. Build the TypeScript code: `npm run build`
2. Set production environment variables
3. Deploy to your preferred platform.

### Frontend Deployment
1. Build the production bundle: `npm run build`
2. Deploy the `dist` folder to your hosting service
3. Update the `VITE_API_BASE_URL` to point to your production backend

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check the `MONGODB_URI` in your `.env` file

2. **Slack OAuth Error**
   - Verify your Slack app credentials
   - Check that redirect URLs match exactly
   - Ensure required scopes are added

3. **CORS Errors**
   - Verify `FRONTEND_URL` in backend `.env` matches your frontend URL
   - Check that the frontend is running on the expected port

4. **Token Refresh Issues**
   - Check that `SLACK_CLIENT_SECRET` is correct
   - Verify the refresh token is stored properly

## API Endpoints

- `GET /api/auth/slack` - Initiate OAuth flow
- `GET /api/auth/slack/callback` - OAuth callback handler
- `POST /api/auth/logout` - Logout endpoint
- `GET /api/channels` - Get available channels
- `POST /api/messages/schedule` - Schedule a message
- `GET /api/messages/scheduled` - Get scheduled messages
- `GET /api/user/profile` - Get user profile

## Challenges & Learnings

### OAuth Token Management
**Challenge**: Implementing secure token refresh without disrupting user experience
- **Problem**: Slack access tokens expire, requiring refresh tokens to maintain functionality
- **Solution**: Implemented automatic token refresh in the backend service layer with transparent handling
- **Learning**: Always design token management with expiration in mind from the start

### Scheduled Message Processing
**Challenge**: Ensuring reliable message delivery with proper error handling
- **Problem**: Cron jobs could fail, messages could be lost, and status tracking was complex
- **Solution**: Implemented database-based queue with status tracking (pending → sent/failed) and error recovery
- **Learning**: Database-driven queues are more reliable than in-memory solutions for persistence

### CORS and Authentication Flow
**Challenge**: Managing cross-origin requests while maintaining security
- **Problem**: Frontend and backend running on different ports required careful CORS configuration
- **Solution**: Configured CORS with specific origins and credentials, implemented proper JWT token handling
- **Learning**: Security headers and CORS configuration are crucial for production applications

### TypeScript Integration
**Challenge**: Maintaining type safety across frontend and backend
- **Problem**: API contracts between frontend and backend needed to stay synchronized
- **Solution**: Shared TypeScript interfaces and strict type checking on both ends
- **Learning**: TypeScript significantly reduces runtime errors and improves development experience

### Real-time Status Updates
**Challenge**: Providing users with real-time feedback on scheduled message status
- **Problem**: Users needed to know when messages were sent or failed
- **Solution**: Implemented status tracking in the database with periodic frontend polling
- **Learning**: Simple polling can be effective for non-critical real-time updates

### Slack API Rate Limiting
**Challenge**: Handling Slack API rate limits gracefully
- **Problem**: Slack APIs have rate limits that could cause message sending failures
- **Solution**: Implemented exponential backoff and retry logic in the Slack service
- **Learning**: Always implement rate limiting handling when working with third-party APIs

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request


