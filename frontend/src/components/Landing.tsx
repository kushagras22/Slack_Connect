import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuthHook';
import { Slack, MessageSquare, Clock, Shield, Zap, Users } from 'lucide-react';

export const Landing: React.FC = () => {
  const { isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && !loading) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, loading, navigate]);

  const handleConnectToSlack = () => {
    window.location.href = `${import.meta.env.VITE_API_BASE_URL}/auth/slack`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-slack-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-slack-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <Slack className="h-10 w-10 text-slack-500" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Slack Connect</h1>
                <p className="text-sm text-gray-600">Message scheduling made simple</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Schedule Your Slack Messages
            <span className="text-primary-600"> Like a Pro</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Connect your Slack workspace, send immediate messages, and schedule messages for future delivery. 
            Perfect timing for your team communications.
          </p>
          
          <button
            onClick={handleConnectToSlack}
            className="inline-flex items-center space-x-3 bg-slack-500 text-white px-8 py-4 rounded-lg text-lg font-semibold bg-blue-500 hover:bg-blue-600 transition-all transform hover:scale-105 shadow-lg hover:shadow-xl"
          >
            <Slack className="h-6 w-6" />
            <span>Connect to Slack</span>
          </button>

          <p className="text-sm text-gray-500 mt-4">
            Secure OAuth 2.0 authentication • No passwords stored
          </p>
        </div>

        {/* Features Grid */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="card p-8 text-center hover:shadow-lg transition-shadow">
            <div className="bg-primary-100 rounded-full p-4 w-16 h-16 mx-auto mb-6">
              <MessageSquare className="h-8 w-8 text-primary-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Instant Messaging</h3>
            <p className="text-gray-600">
              Send messages immediately to any Slack channel you have access to. 
              Quick and reliable delivery every time.
            </p>
          </div>

          <div className="card p-8 text-center hover:shadow-lg transition-shadow">
            <div className="bg-green-100 rounded-full p-4 w-16 h-16 mx-auto mb-6">
              <Clock className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Smart Scheduling</h3>
            <p className="text-gray-600">
              Schedule messages for any future date and time. Perfect for 
              reminders, announcements, and time-zone coordination.
            </p>
          </div>

          <div className="card p-8 text-center hover:shadow-lg transition-shadow">
            <div className="bg-purple-100 rounded-full p-4 w-16 h-16 mx-auto mb-6">
              <Shield className="h-8 w-8 text-purple-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Secure & Private</h3>
            <p className="text-gray-600">
              OAuth 2.0 authentication with automatic token refresh. 
              Your data is encrypted and never stored unnecessarily.
            </p>
          </div>

          <div className="card p-8 text-center hover:shadow-lg transition-shadow">
            <div className="bg-yellow-100 rounded-full p-4 w-16 h-16 mx-auto mb-6">
              <Zap className="h-8 w-8 text-yellow-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Lightning Fast</h3>
            <p className="text-gray-600">
              Built with modern technology for instant responses. 
              Real-time updates and seamless user experience.
            </p>
          </div>

          <div className="card p-8 text-center hover:shadow-lg transition-shadow">
            <div className="bg-blue-100 rounded-full p-4 w-16 h-16 mx-auto mb-6">
              <Users className="h-8 w-8 text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Team Friendly</h3>
            <p className="text-gray-600">
              Access all your channels - public, private, and direct messages. 
              Perfect for team coordination and management.
            </p>
          </div>

          <div className="card p-8 text-center hover:shadow-lg transition-shadow">
            <div className="bg-red-100 rounded-full p-4 w-16 h-16 mx-auto mb-6">
              <Clock className="h-8 w-8 text-red-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Message Management</h3>
            <p className="text-gray-600">
              View, track, and cancel scheduled messages easily. 
              Full control over your message queue with real-time status.
            </p>
          </div>
        </div>

        {/* CTA Section */}
        <div className="mt-20 text-center bg-white rounded-2xl p-12 shadow-xl">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Ready to Transform Your Slack Workflow?
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            Join thousands of teams already using Slack Connect to schedule their communications.
          </p>
          
          <button
            onClick={handleConnectToSlack}
            className="inline-flex items-center space-x-3 bg-gradient-to-r from-slack-500 to-primary-600 text-white bg-blue-500 px-10 py-4 rounded-lg text-lg font-semibold hover:bg-blue-600 transition-all transform hover:scale-105 shadow-lg hover:shadow-xl "
          >
            <Slack className="h-6 w-6" />
            <span>Get Started Now</span>
          </button>

          <div className="mt-8 flex items-center justify-center space-x-8 text-sm text-gray-500">
            <div className="flex items-center space-x-2">
              <Shield className="h-4 w-4" />
              <span>Secure OAuth</span>
            </div>
            <div className="flex items-center space-x-2">
              <Zap className="h-4 w-4" />
              <span>Instant Setup</span>
            </div>
            <div className="flex items-center space-x-2">
              <Users className="h-4 w-4" />
              <span>Team Ready</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <Slack className="h-8 w-8" />
            <span className="text-xl font-bold">Slack Connect</span>
          </div>
          <p className="text-gray-400 mb-4">
            Making Slack communication scheduling simple and efficient.
          </p>
          <p className="text-sm text-gray-500">
            © 2025 Slack Connect. Built with ❤️ for better team communication.
          </p>
        </div>
      </footer>
    </div>
  );
};