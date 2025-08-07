import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuthHook';
import { CheckCircle, AlertCircle, Loader } from 'lucide-react';

export const AuthCallback: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const token = localStorage.get('auth_token');
        const error = searchParams.get('error');

        if (error) {
          setStatus('error');
          setMessage(getErrorMessage(error));
          return;
        }

        if (!token) {
          setStatus('error');
          setMessage('No authentication token received');
          return;
        }

        // Login with the received token
        await login(token);
        setStatus('success');
        setMessage('Successfully connected to Slack!');

        // Redirect to dashboard after a short delay
        setTimeout(() => {
          navigate('/dashboard');
        }, 2000);
      } catch (error) {
        console.error('Auth callback error:', error);
        setStatus('error');
        setMessage('Failed to complete authentication');
      }
    };

    handleCallback();
  }, [searchParams, login, navigate]);

  const getErrorMessage = (error: string): string => {
    switch (error) {
      case 'access_denied':
        return 'You denied access to your Slack workspace';
      case 'oauth_failed':
        return 'OAuth authentication failed. Please try again.';
      case 'no_code':
        return 'No authorization code received from Slack';
      default:
        return `Authentication error: ${error}`;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-slack-50 flex items-center justify-center">
      <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full mx-4">
        <div className="text-center">
          {status === 'loading' && (
            <>
              <Loader className="h-16 w-16 text-primary-600 animate-spin mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Connecting to Slack</h2>
              <p className="text-gray-600">Please wait while we complete your authentication...</p>
            </>
          )}

          {status === 'success' && (
            <>
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Connection Successful!</h2>
              <p className="text-gray-600 mb-4">{message}</p>
              <p className="text-sm text-gray-500">Redirecting you to your dashboard...</p>
            </>
          )}

          {status === 'error' && (
            <>
              <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Connection Failed</h2>
              <p className="text-gray-600 mb-6">{message}</p>
              <button
                onClick={() => navigate('/')}
                className="bg-zinc-300 rounded-lg p-2 text-lg font-semibold hover:bg-zinc-200 w-full transform"
              >
                Try Again
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};