import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuthHook';
import { MessageComposer } from './MessageComposer';
import { apiService } from '../services/api';
import { SlackChannel } from '../types';
import { Loader, AlertCircle, RefreshCw } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  
  const [channels, setChannels] = useState<SlackChannel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/');
      return;
    }

    if (isAuthenticated) {
      fetchChannels();
    }
  }, [isAuthenticated, authLoading, navigate]);

  const fetchChannels = async () => {
    try {
      setLoading(true);
      setError(null);
      const channelData = await apiService.getChannels();
      setChannels(channelData);
    } catch (err) {
      console.error('Error fetching channels:', err);
      setError(apiService.handleError(err));
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Send Message</h1>
          <p className="text-gray-600 mt-1">
            Send immediate messages or schedule them for later delivery
          </p>
        </div>
        
        <button
          onClick={fetchChannels}
          disabled={loading}
          className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Channels</span>
        </button>
      </div>

      {/* Connection Status */}
      {user && (
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className={`w-3 h-3 rounded-full ${user.isTokenValid ? 'bg-green-500' : 'bg-red-500'}`} />
              <div>
                <p className="font-medium text-gray-900">
                  Connected to {user.teamName || 'Slack Workspace'}
                </p>
                <p className="text-sm text-gray-600 font-semibold">
                  {user.userName} {user.isTokenValid ? 'Active Connection' : 'Token Expired'}
                </p>
              </div>
            </div>
            
            {!user.isTokenValid && (
              <button
                onClick={() => window.location.href = `${import.meta.env.VITE_API_BASE_URL}/auth/slack`}
                className="btn-slack text-sm px-4 py-2"
              >
                Reconnect
              </button>
            )}
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="card p-4 border-red-200 bg-red-50">
          <div className="flex items-start space-x-3">
            <AlertCircle className="h-5 w-5 text-red-500 mt-0.5" />
            <div>
              <h3 className="text-sm font-medium text-red-800">Error Loading Channels</h3>
              <p className="text-sm text-red-700 mt-1">{error}</p>
              <button
                onClick={fetchChannels}
                className="mt-2 text-sm text-red-600 hover:text-red-800 underline"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="card p-8">
          <div className="flex items-center justify-center space-x-3">
            <Loader className="h-5 w-5 animate-spin text-primary-600" />
            <span className="text-gray-600">Loading your Slack channels...</span>
          </div>
        </div>
      )}

      {/* Message Composer */}
      {!loading && !error && channels.length > 0 && (
        <MessageComposer channels={channels} />
      )}

      {/* No Channels State */}
      {!loading && !error && channels.length === 0 && (
        <div className="card p-8 text-center">
          <div className="text-gray-500">
            <h3 className="text-lg font-medium mb-2">No Channels Found</h3>
            <p className="mb-4">
              We couldn't find any channels you have access to. This might be because:
            </p>
            <ul className="text-left text-sm space-y-1 mb-6 inline-block">
              <li>• You don't have permission to view channels</li>
              <li>• The Slack app needs additional permissions</li>
              <li>• Your workspace doesn't have any channels</li>
            </ul>
            <button
              onClick={() => window.location.href = `${import.meta.env.VITE_API_BASE_URL}/auth/slack`}
              className="btn-slack"
            >
              Reconnect to Slack
            </button>
          </div>
        </div>
      )}
    </div>
  );
};