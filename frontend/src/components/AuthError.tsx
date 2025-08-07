import React from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { AlertTriangle, Home } from 'lucide-react';

export const AuthError: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const error = searchParams.get('error');

  const getErrorMessage = (error: string | null): string => {
    switch (error) {
      case 'access_denied':
        return 'You denied access to your Slack workspace. To use Slack Connect, we need permission to read your channels and send messages.';
      case 'oauth_failed':
        return 'OAuth authentication failed. There might be an issue with the Slack app configuration.';
      case 'no_code':
        return 'No authorization code was received from Slack. Please try the authentication process again.';
      default:
        return error 
          ? `Authentication error: ${error}` 
          : 'An unknown authentication error occurred.';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-gray-50 flex items-center justify-center">
      <div className="bg-white p-8 rounded-2xl shadow-xl max-w-lg w-full mx-4">
        <div className="text-center">
          <AlertTriangle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Authentication Error</h1>
          <p className="text-gray-600 mb-6 leading-relaxed">
            {getErrorMessage(error)}
          </p>
          
          <div className="space-y-3">
            <button
              onClick={() => window.location.href = `${import.meta.env.VITE_API_BASE_URL}/auth/slack`}
              className="btn-slack w-full"
            >
              Try Connecting Again
            </button>
            
            <button
              onClick={() => navigate('/')}
              className="btn-secondary w-full flex items-center justify-center space-x-2"
            >
              <Home className="h-4 w-4" />
              <span>Return to Home</span>
            </button>
          </div>

          <div className="mt-2 p-4 bg-gray-50 rounded-lg">
            <h3 className="text-sm font-medium text-gray-900 mb-2">Need Help?</h3>
            <p className="text-xs text-gray-600">
              If you continue to experience issues, make sure:
            </p>
            <ul className="text-xs text-gray-600 mt-1 list-disc list-inside text-center">
              <li>You have the necessary permissions in your Slack workspace</li>
              <li>Your browser allows cookies and JavaScript</li>
              <li>You're not using private/incognito mode</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};