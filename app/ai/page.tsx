'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface AISuggestion {
  id: string;
  resource_id: string;
  resource_name: string;
  suggestion_type: string;
  title: string;
  description: string;
  potential_savings: number;
  confidence: number;
  impact: string;
  created_at: string;
}

const SUGGESTION_TYPES = {
  terminate_idle: {
    icon: '🛑',
    color: 'bg-red-100 text-red-800',
    title: 'Terminate Idle',
  },
  downsize: {
    icon: '📉',
    color: 'bg-blue-100 text-blue-800',
    title: 'Downsize Instance',
  },
  schedule_offhours: {
    icon: '⏰',
    color: 'bg-yellow-100 text-yellow-800',
    title: 'Schedule Off-hours',
  },
  rightsizing: {
    icon: '⚖️',
    color: 'bg-green-100 text-green-800',
    title: 'Right-sizing',
  },
};

const IMPACT_COLORS = {
  high: 'bg-red-100 text-red-800',
  medium: 'bg-yellow-100 text-yellow-800',
  low: 'bg-green-100 text-green-800',
};

export default function AISuggestionsPage() {
  const [suggestions, setSuggestions] = useState<AISuggestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const router = useRouter();

  const fetchSuggestions = async (showRefreshing = false) => {
    if (showRefreshing) setRefreshing(true);
    
    try {
      const response = await fetch('/api/ai/suggestions', {
        credentials: 'include',
      });

      if (response.ok) {
        const result = await response.json();
        setSuggestions(result.suggestions || []);
        setError('');
        setLastUpdate(new Date());
      } else {
        const result = await response.json();
        setError(result.error || 'Failed to fetch AI suggestions');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchSuggestions();
  }, []);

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

  const getTotalSavings = () => {
    return suggestions.reduce((total, suggestion) => total + suggestion.potential_savings, 0);
  };

  const implementSuggestion = (suggestion: AISuggestion) => {
    // Redirect to actions page with suggestion context
    router.push(`/actions?suggestion=${suggestion.id}&type=${suggestion.suggestion_type}&resource=${suggestion.resource_id}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading AI suggestions...</p>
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
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Cloudify AI Optimization</h1>
                <p className="text-gray-600 mt-1">Gemini-powered recommendations for your cloud infrastructure</p>
              </div>
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => fetchSuggestions(true)}
                  disabled={refreshing}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                >
                  {refreshing ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Analyzing...
                    </>
                  ) : (
                    <>
                      🔄 Refresh Analysis
                    </>
                  )}
                </button>
                <div className="text-right">
                  <div className="text-sm text-gray-500">Last updated</div>
                  <div className="text-sm font-medium text-gray-900">
                    {lastUpdate.toLocaleString('en-IN', {
                      timeZone: 'Asia/Kolkata',
                      hour: '2-digit',
                      minute: '2-digit',
                    })} IST
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <span className="text-2xl">🤖</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">AI Suggestions</p>
                <p className="text-2xl font-bold text-gray-900">{suggestions.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <span className="text-2xl">💰</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Potential Savings</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(getTotalSavings())}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-red-100 rounded-lg">
                <span className="text-2xl">🎯</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">High Impact</p>
                <p className="text-2xl font-bold text-gray-900">
                  {suggestions.filter(s => s.impact === 'high').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <span className="text-2xl">📈</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Avg Confidence</p>
                <p className="text-2xl font-bold text-gray-900">
                  {suggestions.length > 0 
                    ? Math.round(suggestions.reduce((sum, s) => sum + s.confidence, 0) / suggestions.length)
                    : 0}%
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* AI Suggestions List */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Optimization Recommendations</h3>
            <p className="text-sm text-gray-600 mt-1">
              AI-powered suggestions based on your current usage patterns
            </p>
          </div>

          {suggestions.length === 0 ? (
            <div className="p-8 text-center">
              <div className="text-6xl mb-4">🎉</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">All Optimized!</h3>
              <p className="text-gray-600">
                No optimization suggestions at this time. Your infrastructure is running efficiently.
              </p>
              <button
                onClick={() => fetchSuggestions(true)}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Run Analysis Again
              </button>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {suggestions.map((suggestion) => (
                <div key={suggestion.id} className="p-6 hover:bg-gray-50">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center mb-3">
                        <span className="text-2xl mr-3">
                          {SUGGESTION_TYPES[suggestion.suggestion_type as keyof typeof SUGGESTION_TYPES]?.icon || '💡'}
                        </span>
                        <div>
                          <h4 className="text-lg font-semibold text-gray-900">{suggestion.title}</h4>
                          <p className="text-sm text-gray-600">
                            Resource: {suggestion.resource_name} ({suggestion.resource_id})
                          </p>
                        </div>
                      </div>

                      <p className="text-gray-700 mb-4">{suggestion.description}</p>

                      <div className="flex items-center space-x-4 mb-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          SUGGESTION_TYPES[suggestion.suggestion_type as keyof typeof SUGGESTION_TYPES]?.color || 'bg-gray-100 text-gray-800'
                        }`}>
                          {SUGGESTION_TYPES[suggestion.suggestion_type as keyof typeof SUGGESTION_TYPES]?.title || suggestion.suggestion_type}
                        </span>

                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          IMPACT_COLORS[suggestion.impact as keyof typeof IMPACT_COLORS]
                        }`}>
                          {suggestion.impact.toUpperCase()} IMPACT
                        </span>

                        <span className="text-sm text-gray-600">
                          {suggestion.confidence}% confidence
                        </span>

                        <span className="text-sm text-gray-500">
                          {formatTimestamp(suggestion.created_at)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-sm text-gray-600">Potential monthly savings: </span>
                          <span className="text-lg font-semibold text-green-600">
                            {formatCurrency(suggestion.potential_savings * 24 * 30)}
                          </span>
                          <span className="text-sm text-gray-500 ml-2">
                            ({formatCurrency(suggestion.potential_savings)}/hour)
                          </span>
                        </div>

                        <button
                          onClick={() => implementSuggestion(suggestion)}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          Implement Suggestion
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-8 p-6 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-start">
            <div className="text-blue-600 mr-3 text-xl">🧠</div>
            <div>
              <h4 className="font-medium text-blue-900 mb-2">Powered by Google Gemini AI</h4>
              <p className="text-sm text-blue-800">
                Our AI analyzes your last 60 minutes of metrics, usage patterns, and cost data to provide 
                intelligent optimization recommendations. Suggestions are updated in real-time as your 
                infrastructure changes.
              </p>
              <ul className="text-sm text-blue-700 mt-2 space-y-1">
                <li>• <strong>Idle Detection:</strong> Identifies underutilized resources</li>
                <li>• <strong>Right-sizing:</strong> Recommends optimal instance types</li>
                <li>• <strong>Scheduling:</strong> Suggests off-hours shutdown opportunities</li>
                <li>• <strong>Cost Impact:</strong> Calculates potential savings with high accuracy</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
