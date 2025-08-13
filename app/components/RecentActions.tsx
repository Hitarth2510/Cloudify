import React, { useState, useEffect } from 'react';
import { Clock, CheckCircle, XCircle, AlertCircle, TrendingDown } from 'lucide-react';

interface RecentAction {
  id: string;
  timestamp: string;
  action: string;
  resourceName: string;
  instanceId: string;
  provider: string;
  status: 'success' | 'failed' | 'pending';
  savings?: number;
  description: string;
}

const RecentActions: React.FC = () => {
  const [actions, setActions] = useState<RecentAction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecentActions();
    
    // Set up interval to refresh actions every 30 seconds
    const interval = setInterval(fetchRecentActions, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const fetchRecentActions = async () => {
    try {
      const response = await fetch('/api/actions/recent');
      if (response.ok) {
        const data = await response.json();
        setActions(data.actions || []);
      }
    } catch (error) {
      console.error('Failed to fetch recent actions:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-500" />;
      case 'pending':
        return <AlertCircle className="w-4 h-4 text-yellow-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'stop':
        return 'text-red-600 bg-red-100';
      case 'terminate':
        return 'text-red-800 bg-red-200';
      case 'downsize':
        return 'text-orange-600 bg-orange-100';
      case 'start':
        return 'text-green-600 bg-green-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getProviderColor = (provider: string) => {
    switch (provider) {
      case 'aws':
        return 'text-orange-600 bg-orange-50';
      case 'gcp':
        return 'text-blue-600 bg-blue-50';
      case 'azure':
        return 'text-purple-600 bg-purple-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const actionTime = new Date(timestamp);
    const diffInMinutes = Math.floor((now.getTime() - actionTime.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d ago`;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Actions</h3>
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="flex items-center space-x-3">
                <div className="w-4 h-4 bg-gray-200 rounded-full"></div>
                <div className="flex-1 space-y-1">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Recent Actions</h3>
        <Clock className="w-5 h-5 text-gray-400" />
      </div>
      
      {actions.length === 0 ? (
        <div className="text-center py-8">
          <Clock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 text-sm">No recent actions</p>
          <p className="text-gray-400 text-xs">Actions will appear here after you make changes</p>
        </div>
      ) : (
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {actions.map((action) => (
            <div
              key={action.id}
              className="flex items-start space-x-3 p-3 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors"
            >
              <div className="flex-shrink-0 mt-0.5">
                {getStatusIcon(action.status)}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2 mb-1">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getActionColor(action.action)}`}>
                    {action.action.toUpperCase()}
                  </span>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getProviderColor(action.provider)}`}>
                    {action.provider.toUpperCase()}
                  </span>
                </div>
                
                <p className="text-sm text-gray-900 font-medium truncate">
                  {action.resourceName}
                </p>
                
                <p className="text-xs text-gray-500 mb-1">
                  {action.instanceId}
                </p>
                
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">
                    {formatTimeAgo(action.timestamp)}
                  </span>
                  
                  {action.savings && action.savings > 0 && (
                    <div className="flex items-center text-xs text-green-600">
                      <TrendingDown className="w-3 h-3 mr-1" />
                      <span>{formatCurrency(action.savings)}/month</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {actions.length > 0 && (
        <div className="mt-4 pt-3 border-t border-gray-100">
          <p className="text-xs text-gray-500 text-center">
            Total actions tracked: {actions.length}
          </p>
        </div>
      )}
    </div>
  );
};

export default RecentActions;
