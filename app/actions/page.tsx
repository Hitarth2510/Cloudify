'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

interface Resource {
  id: string;
  name: string;
  provider: string;
  instance_type: string;
  state: string;
  cost_per_hour: number;
  region: string;
}

interface ActionLog {
  id: string;
  resource_id: string;
  resource_name: string;
  action_type: string;
  previous_state: string;
  new_state: string;
  cost_savings: number;
  performed_at: string;
  performed_by: string;
}

const verificationSchema = z.object({
  token: z.string().length(6, 'Token must be exactly 6 digits').regex(/^\d+$/, 'Token must be numeric'),
});

type VerificationForm = z.infer<typeof verificationSchema>;

const ACTION_TYPES = {
  stop: {
    icon: '⏸️',
    title: 'Stop Instance',
    description: 'Stop the instance (can be restarted later)',
    color: 'bg-yellow-100 text-yellow-800',
  },
  terminate: {
    icon: '🛑',
    title: 'Terminate Instance',
    description: 'Permanently delete the instance (cannot be undone)',
    color: 'bg-red-100 text-red-800',
  },
  downsize: {
    icon: '📉',
    title: 'Downsize Instance',
    description: 'Change to a smaller, less expensive instance type',
    color: 'bg-blue-100 text-blue-800',
  },
};

const PROVIDER_LOGOS = {
  aws: '🟠',
  gcp: '🔵',
  azure: '🔷',
};

const DOWNSIZE_OPTIONS = {
  't3.large': 't3.medium',
  't3.xlarge': 't3.large',
  'm5.large': 't3.medium',
  'm5.xlarge': 'm5.large',
  'n1-standard-4': 'n1-standard-2',
  'n1-standard-8': 'n1-standard-4',
  'Standard_D4s_v3': 'Standard_D2s_v3',
  'Standard_D8s_v3': 'Standard_D4s_v3',
};

export default function ActionsPage() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [actionLogs, setActionLogs] = useState<ActionLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  const [selectedAction, setSelectedAction] = useState<string>('');
  const [showVerification, setShowVerification] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [projectedSavings, setProjectedSavings] = useState<number>(0);
  
  const searchParams = useSearchParams();
  const suggestionId = searchParams.get('suggestion');
  const suggestedType = searchParams.get('type');
  const suggestedResource = searchParams.get('resource');

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<VerificationForm>({
    resolver: zodResolver(verificationSchema),
  });

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    // Auto-select resource and action if coming from AI suggestions
    if (suggestedResource && suggestedType && resources.length > 0) {
      const resource = resources.find(r => r.id === suggestedResource);
      if (resource) {
        setSelectedResource(resource);
        setSelectedAction(suggestedType);
        calculateSavings(resource, suggestedType);
      }
    }
  }, [resources, suggestedResource, suggestedType]);

  const fetchData = async () => {
    try {
      const response = await fetch('/api/dashboard/data', {
        credentials: 'include',
      });

      if (response.ok) {
        const result = await response.json();
        setResources(result.resources || []);
        
        // Fetch action logs (would be a separate endpoint in real implementation)
        // For now, we'll simulate some logs
        setActionLogs([
          {
            id: '1',
            resource_id: 'i-0e4acfa45d3',
            resource_name: 'Web Server 1',
            action_type: 'stop',
            previous_state: 'running',
            new_state: 'stopped',
            cost_savings: 12.50,
            performed_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
            performed_by: 'ravi@example.com',
          },
          {
            id: '2',
            resource_id: 'gcp-vm-34f2',
            resource_name: 'Analytics Server',
            action_type: 'downsize',
            previous_state: 'n1-standard-4',
            new_state: 'n1-standard-2',
            cost_savings: 15.30,
            performed_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
            performed_by: 'ananya@example.com',
          },
        ]);
        
        setError('');
      } else {
        const result = await response.json();
        setError(result.error || 'Failed to fetch resources');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const calculateSavings = (resource: Resource, actionType: string) => {
    let savings = 0;
    
    switch (actionType) {
      case 'stop':
        savings = resource.cost_per_hour; // Full savings when stopped
        break;
      case 'terminate':
        savings = resource.cost_per_hour; // Full savings when terminated
        break;
      case 'downsize':
        // Estimate 40-60% savings for downsizing
        savings = resource.cost_per_hour * 0.5;
        break;
    }
    
    setProjectedSavings(savings);
  };

  const handleActionSelect = (resource: Resource, actionType: string) => {
    setSelectedResource(resource);
    setSelectedAction(actionType);
    calculateSavings(resource, actionType);
    setShowVerification(true);
  };

  const onSubmit = async (data: VerificationForm) => {
    if (!selectedResource || !selectedAction) return;

    setActionLoading(true);
    setError('');

    try {
      const response = await fetch('/api/actions/execute', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          resourceId: selectedResource.id,
          actionType: selectedAction,
          otpToken: data.token,
          newInstanceType: selectedAction === 'downsize' 
            ? DOWNSIZE_OPTIONS[selectedResource.instance_type as keyof typeof DOWNSIZE_OPTIONS]
            : undefined,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        setShowVerification(false);
        reset();
        fetchData(); // Refresh data
        
        // Add to action logs
        const newLog: ActionLog = {
          id: Date.now().toString(),
          resource_id: selectedResource.id,
          resource_name: selectedResource.name,
          action_type: selectedAction,
          previous_state: selectedResource.state,
          new_state: selectedAction === 'stop' ? 'stopped' : selectedAction === 'terminate' ? 'terminated' : 'running',
          cost_savings: projectedSavings,
          performed_at: new Date().toISOString(),
          performed_by: 'current-user@example.com',
        };
        
        setActionLogs(prev => [newLog, ...prev]);
        
        setSelectedResource(null);
        setSelectedAction('');
      } else {
        setError(result.error || 'Failed to execute action');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setActionLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading resources...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <h1 className="text-3xl font-bold text-gray-900">Resource Actions</h1>
            <p className="text-gray-600 mt-1">Manage your cloud resources with 2FA protection</p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Alert for AI suggestion */}
        {suggestionId && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-start">
              <div className="text-blue-600 mr-3">🤖</div>
              <div>
                <h4 className="font-medium text-blue-900">AI Recommendation</h4>
                <p className="text-sm text-blue-800 mt-1">
                  You're implementing an AI-suggested optimization. The selected resource and action 
                  have been pre-filled based on the recommendation.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Resources Grid */}
        <div className="bg-white rounded-lg shadow mb-8">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Available Resources</h3>
            <p className="text-sm text-gray-600 mt-1">
              Select a resource and action. Destructive actions require 2FA verification.
            </p>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {resources.filter(r => r.state !== 'terminated').map((resource) => (
                <div key={resource.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center">
                      <span className="mr-2">{PROVIDER_LOGOS[resource.provider as keyof typeof PROVIDER_LOGOS]}</span>
                      <h4 className="font-medium text-gray-900">{resource.name}</h4>
                    </div>
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      resource.state === 'running'
                        ? 'bg-green-100 text-green-800'
                        : resource.state === 'stopped'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {resource.state}
                    </span>
                  </div>

                  <div className="text-sm text-gray-600 space-y-1 mb-4">
                    <div>ID: {resource.id}</div>
                    <div>Type: {resource.instance_type}</div>
                    <div>Region: {resource.region}</div>
                    <div>Cost: {formatCurrency(resource.cost_per_hour)}/hour</div>
                  </div>

                  <div className="space-y-2">
                    {resource.state === 'running' && (
                      <>
                        <button
                          onClick={() => handleActionSelect(resource, 'stop')}
                          className="w-full px-3 py-2 text-sm bg-yellow-100 text-yellow-800 rounded hover:bg-yellow-200 transition-colors"
                        >
                          ⏸️ Stop Instance
                        </button>
                        <button
                          onClick={() => handleActionSelect(resource, 'downsize')}
                          disabled={!DOWNSIZE_OPTIONS[resource.instance_type as keyof typeof DOWNSIZE_OPTIONS]}
                          className="w-full px-3 py-2 text-sm bg-blue-100 text-blue-800 rounded hover:bg-blue-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          📉 Downsize Instance
                        </button>
                        <button
                          onClick={() => handleActionSelect(resource, 'terminate')}
                          className="w-full px-3 py-2 text-sm bg-red-100 text-red-800 rounded hover:bg-red-200 transition-colors"
                        >
                          🛑 Terminate Instance
                        </button>
                      </>
                    )}
                    {resource.state === 'stopped' && (
                      <button
                        onClick={() => handleActionSelect(resource, 'terminate')}
                        className="w-full px-3 py-2 text-sm bg-red-100 text-red-800 rounded hover:bg-red-200 transition-colors"
                      >
                        🛑 Terminate Instance
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Action Logs */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Recent Actions</h3>
            <p className="text-sm text-gray-600 mt-1">
              Audit trail of all performed actions
            </p>
          </div>

          {actionLogs.length === 0 ? (
            <div className="p-8 text-center">
              <div className="text-4xl mb-4">📋</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Actions Yet</h3>
              <p className="text-gray-600">
                Actions performed on resources will appear here with full audit details.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {actionLogs.map((log) => (
                <div key={log.id} className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center mb-2">
                        <span className="text-xl mr-3">
                          {ACTION_TYPES[log.action_type as keyof typeof ACTION_TYPES]?.icon || '⚡'}
                        </span>
                        <div>
                          <h4 className="font-medium text-gray-900">
                            {ACTION_TYPES[log.action_type as keyof typeof ACTION_TYPES]?.title || log.action_type}
                          </h4>
                          <p className="text-sm text-gray-600">
                            {log.resource_name} ({log.resource_id})
                          </p>
                        </div>
                      </div>

                      <div className="text-sm text-gray-600 mb-3">
                        State changed from <span className="font-medium">{log.previous_state}</span> to{' '}
                        <span className="font-medium">{log.new_state}</span>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <span className="text-sm text-green-600 font-medium">
                            Savings: {formatCurrency(log.cost_savings)}/hour
                          </span>
                          <span className="text-sm text-gray-500">
                            {formatTimestamp(log.performed_at)}
                          </span>
                          <span className="text-sm text-gray-500">
                            by {log.performed_by}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 2FA Verification Modal */}
      {showVerification && selectedResource && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Confirm Action with 2FA</h3>
            </div>

            <div className="p-6">
              <div className="mb-6">
                <div className="flex items-center mb-3">
                  <span className="text-2xl mr-3">
                    {ACTION_TYPES[selectedAction as keyof typeof ACTION_TYPES]?.icon}
                  </span>
                  <div>
                    <h4 className="font-medium text-gray-900">
                      {ACTION_TYPES[selectedAction as keyof typeof ACTION_TYPES]?.title}
                    </h4>
                    <p className="text-sm text-gray-600">{selectedResource.name}</p>
                  </div>
                </div>

                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
                  <div className="flex items-start">
                    <div className="text-amber-600 mr-3">⚠️</div>
                    <div>
                      <h4 className="font-medium text-amber-800">Action Confirmation</h4>
                      <p className="text-sm text-amber-700 mt-1">
                        {ACTION_TYPES[selectedAction as keyof typeof ACTION_TYPES]?.description}
                      </p>
                      <p className="text-sm text-amber-700 mt-2 font-medium">
                        Projected savings: {formatCurrency(projectedSavings)}/hour
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <label htmlFor="token" className="block text-sm font-medium text-gray-700 mb-2">
                    Enter 2FA Code
                  </label>
                  <input
                    {...register('token')}
                    type="text"
                    id="token"
                    maxLength={6}
                    className="w-full px-3 py-2 text-center text-lg font-mono border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white placeholder-gray-400"
                    placeholder="000000"
                    autoComplete="off"
                  />
                  {errors.token && (
                    <p className="mt-1 text-sm text-red-600">{errors.token.message}</p>
                  )}
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowVerification(false);
                      reset();
                    }}
                    className="px-4 py-2 text-gray-600 hover:text-gray-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {actionLoading ? 'Executing...' : 'Confirm Action'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
