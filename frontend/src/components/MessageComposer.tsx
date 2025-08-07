import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiService } from '../services/api';
import { SlackChannel, SendMessageRequest, ScheduleMessageRequest } from '../types';
import { Send, Clock, Check, AlertCircle, Calendar } from 'lucide-react';
import { format } from 'date-fns';

interface MessageComposerProps {
  channels: SlackChannel[];
}

export const MessageComposer: React.FC<MessageComposerProps> = ({ channels }) => {
  const navigate = useNavigate();

  const [selectedChannel, setSelectedChannel] = useState<string>('');
  const [message, setMessage] = useState('');
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!channels || !Array.isArray(channels)) {
    return <div className='text-center text-lg font-medium mt-36'>No channels available at the moment!</div>;
  }

  const selectedChannelData = Array.isArray(channels) 
  ? channels.find(c => c.id === selectedChannel)
  : undefined;


  const getChannelIcon = (channel: SlackChannel) => {
    if (channel.is_im) return '💬';
    if (channel.is_private) return '🔒';
    return '#';
  };

  const getChannelTypeLabel = (channel: SlackChannel) => {
    if (channel.is_im) return 'Direct Message';
    if (channel.is_private) return 'Private Channel';
    return 'Public Channel';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedChannel || !message.trim()) {
      setError('Please select a channel and enter a message');
      return;
    }

    if (isScheduled) {
      if (!scheduledDate || !scheduledTime) {
        setError('Please select a date and time for scheduling');
        return;
      }

      const scheduledDateTime = new Date(`${scheduledDate}T${scheduledTime}`);
      if (scheduledDateTime <= new Date()) {
        setError('Scheduled time must be in the future');
        return;
      }
    }

    try {
      setSending(true);
      setError(null);
      setSuccess(null);

      if (isScheduled) {
        const scheduledDateTime = new Date(`${scheduledDate}T${scheduledTime}`);
        const scheduleData: ScheduleMessageRequest = {
          channelId: selectedChannel,
          channelName: selectedChannelData?.name || '',
          message: message.trim(),
          scheduledFor: scheduledDateTime.toISOString()
        };

        await apiService.scheduleMessage(scheduleData);
        setSuccess(`Message scheduled for ${format(scheduledDateTime, 'PPpp')}`);
      } else {
        const sendData: SendMessageRequest = {
          channelId: selectedChannel,
          message: message.trim()
        };

        await apiService.sendMessage(sendData);
        setSuccess('Message sent successfully!');
      }

      // Reset form
      setMessage('');
      setScheduledDate('');
      setScheduledTime('');
    } catch (err) {
      console.error('Send message error:', err);
      setError(apiService.handleError(err));
    } finally {
      setSending(false);
    }
  };

  //Get minimum datetime for scheduling (1 minute from now)
  const getMinDateTime = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 1);
    return now.toISOString().slice(0, 16);
  };

  const characterCount = message.length;
  const maxCharacters = 4000;
  const isOverLimit = characterCount > maxCharacters;

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Compose Message</h2>
        <div className="flex items-center space-x-4">
          <label className="flex items-center space-x-2 text-sm">
            <input
              type="checkbox"
              checked={isScheduled}
              onChange={(e) => setIsScheduled(e.target.checked)}
              className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
            />
            <span>Schedule for later</span>
          </label>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Channel Selection */}
        <div>
          <label htmlFor="channel" className="block text-sm font-medium text-gray-700 mb-2">
            Select Channel
          </label>
          <select
            id="channel"
            value={selectedChannel}
            onChange={(e) => setSelectedChannel(e.target.value)}
            className="input"
            required
          >
            <option value="">Choose a channel...</option>
            {channels.map((channel) => (
              <option key={channel.id} value={channel.id}>
                {getChannelIcon(channel)} {channel.name} ({getChannelTypeLabel(channel)})
              </option>
            ))}
          </select>
        </div>

        {/* Schedule DateTime */}
        {isScheduled && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div>
              <label htmlFor="scheduledDate" className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="inline h-4 w-4 mr-1" />
                Date
              </label>
              <input
                type="date"
                id="scheduledDate"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="input"
                required={isScheduled}
              />
            </div>
            <div>
              <label htmlFor="scheduledTime" className="block text-sm font-medium text-gray-700 mb-2">
                <Clock className="inline h-4 w-4 mr-1" />
                Time
              </label>
              <input
                type="time"
                id="scheduledTime"
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                className="input"
                required={isScheduled}
              />
            </div>
          </div>
        )}

        {/* Message Input */}
        <div>
          <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
            Message
          </label>
          <textarea
            id="message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Enter your message here..."
            rows={6}
            className={`textarea ${isOverLimit ? 'border-red-300 focus:ring-red-500' : ''}`}
            required
          />
          <div className="flex justify-between items-center mt-2">
            <p className={`text-sm ${isOverLimit ? 'text-red-600' : 'text-gray-500'}`}>
              {characterCount} / {maxCharacters} characters
            </p>
          </div>
        </div>

        {/* Success Message */}
        {success && (
          <div className="flex items-start space-x-3 p-4 bg-green-50 border border-green-200 rounded-lg">
            <Check className="h-5 w-5 text-green-500 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-green-800">{success}</p>
              {isScheduled && (
                <button
                  type="button"
                  onClick={() => navigate('/scheduled')}
                  className="mt-2 text-sm text-green-600 hover:text-green-800 underline"
                >
                  View scheduled messages
                </button>
              )}
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="flex items-start space-x-3 p-4 bg-red-50 border border-red-200 rounded-lg">
            <AlertCircle className="h-5 w-5 text-red-500 mt-0.5" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Submit Button */}
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-500">
            {selectedChannelData && (
              <span>
                Sending to {getChannelIcon(selectedChannelData)} <strong>{selectedChannelData.name}</strong>
                {isScheduled && scheduledDate && scheduledTime && (
                  <span> on {format(new Date(`${scheduledDate}T${scheduledTime}`), 'PPpp')}</span>
                )}
              </span>
            )}
          </div>
          
          <button
            type="submit"
            disabled={sending || isOverLimit || !selectedChannel || !message.trim()}
            className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 ${
              isScheduled
                ? 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500 disabled:bg-gray-300'
                : 'bg-primary-600 text-white hover:bg-primary-700 focus:ring-primary-500 disabled:bg-gray-300'
            }`}
          >
            {sending ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>{isScheduled ? 'Scheduling...' : 'Sending...'}</span>
              </>
            ) : (
              <>
                {isScheduled ? <Clock className="h-4 w-4" /> : <Send className="h-4 w-4" />}
                <span>{isScheduled ? 'Schedule Message' : 'Send Message'}</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};