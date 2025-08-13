import React, { useState, useEffect } from 'react';
import { X, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

interface ServiceStateChange {
  serviceName: string;
  instanceId: string;
  provider: string;
  oldState: string;
  newState: string;
  timestamp: string;
}

interface Notification extends ServiceStateChange {
  id: string;
}

const ServiceNotification: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    const handleServiceStateChange = (event: CustomEvent<ServiceStateChange>) => {
      const notification: Notification = {
        ...event.detail,
        id: `notification-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
      };

      setNotifications(prev => [...prev, notification]);

      // Auto-remove notification after 10 seconds
      setTimeout(() => {
        setNotifications(prev => prev.filter(n => n.id !== notification.id));
      }, 10000);
    };

    window.addEventListener('serviceStateChange', handleServiceStateChange as EventListener);

    return () => {
      window.removeEventListener('serviceStateChange', handleServiceStateChange as EventListener);
    };
  }, []);

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const getStateIcon = (state: string) => {
    switch (state) {
      case 'running':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'stopped':
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
    }
  };

  const getStateColor = (state: string) => {
    switch (state) {
      case 'running':
        return 'border-green-500 bg-green-50';
      case 'stopped':
        return 'border-red-500 bg-red-50';
      default:
        return 'border-yellow-500 bg-yellow-50';
    }
  };

  const getProviderColor = (provider: string) => {
    switch (provider) {
      case 'aws':
        return 'text-orange-600 bg-orange-100';
      case 'gcp':
        return 'text-blue-600 bg-blue-100';
      case 'azure':
        return 'text-purple-600 bg-purple-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm">
      {notifications.map(notification => (
        <div
          key={notification.id}
          className={`border-l-4 rounded-lg shadow-lg p-4 bg-white ${getStateColor(notification.newState)} animate-slide-in-right`}
        >
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-3">
              {getStateIcon(notification.newState)}
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2 mb-1">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {notification.serviceName}
                  </p>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getProviderColor(notification.provider)}`}>
                    {notification.provider.toUpperCase()}
                  </span>
                </div>
                <p className="text-xs text-gray-600 mb-1">
                  {notification.instanceId}
                </p>
                <p className="text-sm text-gray-800">
                  Status changed: <span className="font-medium text-gray-500">{notification.oldState}</span> → <span className={`font-medium ${notification.newState === 'running' ? 'text-green-600' : 'text-red-600'}`}>{notification.newState}</span>
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {new Date(notification.timestamp).toLocaleTimeString()}
                </p>
              </div>
            </div>
            <button
              onClick={() => removeNotification(notification.id)}
              className="ml-2 flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ServiceNotification;
