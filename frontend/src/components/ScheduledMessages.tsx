import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuthHook';
import { apiService } from '../services/api';
import { ScheduledMessage } from '../types';
import { 
  Clock, 
  Trash2, 
  RefreshCw, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Calendar,
  MessageSquare,
  Plus
} from 'lucide-react';
import { format, isPast } from 'date-fns';

export const ScheduledMessages: React.FC = () => {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  
  const [messages, setMessages] = useState<ScheduledMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingIds, setCancellingIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/');
      return;
    }

    if (isAuthenticated) {
      fetchScheduledMessages();
    }
  }, [isAuthenticated, authLoading, navigate]);

  const fetchScheduledMessages = async () => {
    try {
      setLoading(true);
      setError(null);
      const messageData = await apiService.getScheduledMessages();
      setMessages(messageData);
    } catch (err) {
      console.error('Error fetching scheduled messages:', err);
      setError(apiService.handleError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleCancelMessage = async (messageId: string) => {
    if (cancellingIds.has(messageId)) return;

    try {
      setCancellingIds(prev => new Set([...prev, messageId]));
      await apiService.cancelScheduledMessage(messageId);
      
      // Update local state
      setMessages(prev => 
        prev.map(msg => 
          msg.id === messageId 
            ? { ...msg, status: 'cancelled' }
            : msg
        )
      );
    } catch (err) {
      console.error('Error cancelling message:', err);
      // Could show a toast error here
    } finally {
      setCancellingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(messageId);
        return newSet;
      });
    }
  };

  const getStatusIcon = (status: string, scheduledFor: string) => {
    const scheduledTime = new Date(scheduledFor);
    
    switch (status) {
      case 'sent':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'cancelled':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'failed':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      case 'pending':
        if (isPast(scheduledTime)) {
          return <Clock className="h-5 w-5 text-yellow-500 animate-pulse" />;
        }
        return <Clock className="h-5 w-5 text-blue-500" />;
      default:
        return <Clock className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusText = (status: string, scheduledFor: string) => {
    const scheduledTime = new Date(scheduledFor);
    
    switch (status) {
      case 'sent':
        return 'Sent';
      case 'cancelled':
        return 'Cancelled';
      case 'failed':
        return 'Failed';
      case 'pending':
        if (isPast(scheduledTime)) {
          return 'Sending...';
        }
        return 'Scheduled';
      default:
        return 'Unknown';
    }
  };

  const getStatusColor = (status: string, scheduledFor: string) => {
    const scheduledTime = new Date(scheduledFor);
    
    switch (status) {
      case 'sent':
        return 'text-green-700 bg-green-100';
      case 'cancelled':
        return 'text-red-700 bg-red-100';
      case 'failed':
        return 'text-red-700 bg-red-100';
      case 'pending':
        if (isPast(scheduledTime)) {
          return 'text-yellow-700 bg-yellow-100';
        }
        return 'text-blue-700 bg-blue-100';
      default:
        return 'text-gray-700 bg-gray-100';
    }
  };

  const formatScheduledTime = (scheduledFor: string) => {
    const scheduledTime = new Date(scheduledFor);
    
    if (isPast(scheduledTime)) {
      return `Was scheduled for ${format(scheduledTime, 'PPpp')}`;
    }
    
    return `Scheduled for ${format(scheduledTime, 'PPpp')}`;
  };

  const pendingMessages = Array.isArray(messages) ? messages.filter(msg => msg.status === 'pending') : undefined;
  const completedMessages = Array.isArray(messages) ? messages.filter(msg => msg.status !== 'pending') : undefined;

  if (!pendingMessages || !Array.isArray(messages) || !completedMessages) {
    return <div className='text-center text-xl mt-64'>No scheduled messages available!</div>;
  }

  if (authLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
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
          <h1 className="text-3xl font-bold text-gray-900">Scheduled Messages</h1>
          <p className="text-gray-600 mt-1">
            Manage your scheduled Slack messages
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={fetchScheduledMessages}
            disabled={loading}
            className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          
          <button
            onClick={() => navigate('/dashboard')}
            className="btn-primary flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>New Message</span>
          </button>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="card p-4 border-red-200 bg-red-50">
          <div className="flex items-start space-x-3">
            <AlertCircle className="h-5 w-5 text-red-500 mt-0.5" />
            <div>
              <h3 className="text-sm font-medium text-red-800">Error Loading Messages</h3>
              <p className="text-sm text-red-700 mt-1">{error}</p>
              <button
                onClick={fetchScheduledMessages}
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
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary-600"></div>
            <span className="text-gray-600">Loading scheduled messages...</span>
          </div>
        </div>
      )}

      {/* Content */}
      {!loading && !error && (
        <>
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="card p-6">
              <div className="flex items-center space-x-3">
                <div className="bg-blue-100 rounded-full p-3">
                  <Clock className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{pendingMessages.length}</p>
                  <p className="text-sm text-gray-600">Pending</p>
                </div>
              </div>
            </div>
            
            <div className="card p-6">
              <div className="flex items-center space-x-3">
                <div className="bg-green-100 rounded-full p-3">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    {messages.filter(m => m.status === 'sent').length}
                  </p>
                  <p className="text-sm text-gray-600">Sent</p>
                </div>
              </div>
            </div>
            
            <div className="card p-6">
              <div className="flex items-center space-x-3">
                <div className="bg-gray-100 rounded-full p-3">
                  <MessageSquare className="h-6 w-6 text-gray-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{messages.length}</p>
                  <p className="text-sm text-gray-600">Total</p>
                </div>
              </div>
            </div>
          </div>

          {/* Pending Messages */}
          {pendingMessages.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Pending Messages</h2>
              <div className="space-y-4">
                {pendingMessages.map((message) => (
                  <div key={message.id} className="card p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0 space-y-3">
                        {/* Header */}
                        <div className="flex items-center space-x-3">
                          {getStatusIcon(message.status, message.scheduledFor)}
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(message.status, message.scheduledFor)}`}>
                            {getStatusText(message.status, message.scheduledFor)}
                          </span>
                          <span className="text-sm text-gray-500">
                            #{message.channelName}
                          </span>
                        </div>
                        
                        <div className="bg-gray-50 rounded-lg p-4">
                          <p className="text-gray-900 whitespace-pre-wrap">{message.message}</p>
                        </div>
                        
                        {/* Timing */}
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <div className="flex items-center space-x-1">
                            <Calendar className="h-4 w-4" />
                            <span>{formatScheduledTime(message.scheduledFor)}</span>
                          </div>
                          <span>•</span>
                          <span>Created {format(new Date(message.createdAt), 'PPp')}</span>
                        </div>
                      </div>
                      
                      {/* Actions */}
                      <div className="ml-4">
                        <button
                          onClick={() => handleCancelMessage(message.id)}
                          disabled={cancellingIds.has(message.id)}
                          className="flex items-center space-x-1 px-3 py-2 text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                        >
                          {cancellingIds.has(message.id) ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600"></div>
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                          <span>{cancellingIds.has(message.id) ? 'Cancelling...' : 'Cancel'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Completed Messages */}
          {completedMessages.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Message History</h2>
              <div className="space-y-4">
                {completedMessages.map((message) => (
                  <div key={message.id} className="card p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0 space-y-3">
                        {/* Header */}
                        <div className="flex items-center space-x-3">
                          {getStatusIcon(message.status, message.scheduledFor)}
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(message.status, message.scheduledFor)}`}>
                            {getStatusText(message.status, message.scheduledFor)}
                          </span>
                          <span className="text-sm text-gray-500">
                            #{message.channelName}
                          </span>
                        </div>
                        
                        {/* Message */}
                        <div className="bg-gray-50 rounded-lg p-4">
                          <p className="text-gray-900 whitespace-pre-wrap">{message.message}</p>
                        </div>
                        
                        {/* Timing */}
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <div className="flex items-center space-x-1">
                            <Calendar className="h-4 w-4" />
                            <span>{formatScheduledTime(message.scheduledFor)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Empty State */}
          {messages.length === 0 && (
            <div className="card p-12 text-center">
              <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Scheduled Messages</h3>
              <p className="text-gray-600 mb-6">
                You haven't scheduled any messages yet. Create your first scheduled message to get started.
              </p>
              <button
                onClick={() => navigate('/dashboard')}
                className="btn-primary flex items-center space-x-2 mx-auto"
              >
                <Plus className="h-4 w-4" />
                <span>Schedule Your First Message</span>
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};