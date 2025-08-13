import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Brain, TrendingUp, Zap, Shield, DollarSign, Loader2, RefreshCw, AlertTriangle } from 'lucide-react';

interface OptimizationSuggestion {
  type: 'cost' | 'performance' | 'security' | 'efficiency';
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  potentialSavings: number;
  action: string;
  provider?: string;
  instanceId?: string;
}

interface AISuggestionsResponse {
  suggestions: OptimizationSuggestion[];
  metricsData: {
    totalInstances: number;
    totalCostINR: number;
    avgCpuUsage: number;
    avgMemoryUsage: number;
    timeRange: string;
  };
  generatedAt: string;
}

const getTypeIcon = (type: string) => {
  switch (type) {
    case 'cost': return <DollarSign className="w-4 h-4" />;
    case 'performance': return <TrendingUp className="w-4 h-4" />;
    case 'security': return <Shield className="w-4 h-4" />;
    case 'efficiency': return <Zap className="w-4 h-4" />;
    default: return <Brain className="w-4 h-4" />;
  }
};

const getTypeColor = (type: string) => {
  switch (type) {
    case 'cost': return 'bg-green-100 text-green-800 border-green-200';
    case 'performance': return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'security': return 'bg-red-100 text-red-800 border-red-200';
    case 'efficiency': return 'bg-purple-100 text-purple-800 border-purple-200';
    default: return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

const getImpactColor = (impact: string) => {
  switch (impact) {
    case 'high': return 'bg-red-100 text-red-800 border-red-200';
    case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'low': return 'bg-green-100 text-green-800 border-green-200';
    default: return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

export default function AISidebar() {
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  const { 
    data: aiData, 
    isLoading, 
    error, 
    refetch,
    isRefetching 
  } = useQuery<AISuggestionsResponse>({
    queryKey: ['/api/ai/suggestions'],
    queryFn: async () => {
      const response = await fetch('/api/ai/suggestions');
      if (!response.ok) {
        throw new Error('Failed to fetch AI suggestions');
      }
      return response.json();
    },
    refetchInterval: 60000, // Refresh every minute
    retry: 2
  });

  const handleRefresh = () => {
    setLastRefresh(new Date());
    refetch();
  };

  const suggestions = aiData?.suggestions || [];
  const metricsData = aiData?.metricsData;
  const totalSavings = suggestions.reduce((sum, s) => sum + s.potentialSavings, 0);

  return (
    <div className="w-96 bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 flex flex-col h-full">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Brain className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              AI Insights
            </h2>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRefresh}
            disabled={isLoading || isRefetching}
            data-testid="button-refresh-ai"
          >
            <RefreshCw className={`w-4 h-4 ${(isLoading || isRefetching) ? 'animate-spin' : ''}`} />
          </Button>
        </div>
        
        <p className="text-sm text-gray-600 dark:text-gray-400">
          AI-powered optimization recommendations
        </p>
        
        {metricsData && (
          <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
            <div className="text-sm space-y-1">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Instances:</span>
                <span className="font-medium">{metricsData.totalInstances}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Monthly Cost:</span>
                <span className="font-medium">₹{metricsData.totalCostINR.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Avg CPU:</span>
                <span className="font-medium">{metricsData.avgCpuUsage}%</span>
              </div>
              {totalSavings > 0 && (
                <div className="flex justify-between pt-2 border-t border-blue-200 dark:border-blue-800">
                  <span className="text-green-600 dark:text-green-400 font-medium">Potential Savings:</span>
                  <span className="font-bold text-green-600 dark:text-green-400">₹{totalSavings.toLocaleString()}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <ScrollArea className="flex-1 p-6">
        {isLoading && (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
            <span className="ml-2 text-gray-600 dark:text-gray-400">Analyzing your infrastructure...</span>
          </div>
        )}

        {error && (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <AlertTriangle className="w-12 h-12 text-red-500 mb-3" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Unable to Generate Insights
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              {error instanceof Error ? error.message : 'Failed to fetch AI suggestions'}
            </p>
            <Button onClick={handleRefresh} size="sm" data-testid="button-retry-ai">
              Try Again
            </Button>
          </div>
        )}

        {!isLoading && !error && suggestions.length === 0 && (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Brain className="w-12 h-12 text-gray-400 mb-3" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              No Suggestions Available
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Waiting for sufficient metrics data to generate AI insights.
            </p>
          </div>
        )}

        {!isLoading && !error && suggestions.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Recommendations ({suggestions.length})
              </h3>
              <Badge variant="secondary" className="text-xs">
                {aiData?.generatedAt ? new Date(aiData.generatedAt).toLocaleTimeString() : 'Just now'}
              </Badge>
            </div>

            {suggestions.map((suggestion, index) => (
              <Card key={index} className="border border-gray-200 dark:border-gray-700">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      {getTypeIcon(suggestion.type)}
                      <CardTitle className="text-sm font-medium">
                        {suggestion.title}
                      </CardTitle>
                    </div>
                    <div className="flex gap-1">
                      <Badge variant="outline" className={`text-xs ${getTypeColor(suggestion.type)}`}>
                        {suggestion.type}
                      </Badge>
                      <Badge variant="outline" className={`text-xs ${getImpactColor(suggestion.impact)}`}>
                        {suggestion.impact}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="pt-0">
                  <CardDescription className="text-sm mb-3">
                    {suggestion.description}
                  </CardDescription>
                  
                  {suggestion.potentialSavings > 0 && (
                    <div className="flex items-center gap-2 mb-3 p-2 bg-green-50 dark:bg-green-950 rounded-md">
                      <DollarSign className="w-4 h-4 text-green-600" />
                      <span className="text-sm font-medium text-green-700 dark:text-green-300">
                        Potential savings: ₹{suggestion.potentialSavings.toLocaleString()}
                      </span>
                    </div>
                  )}
                  
                  <div className="space-y-2">
                    <div>
                      <span className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                        Recommended Action:
                      </span>
                      <p className="text-sm text-gray-900 dark:text-white mt-1">
                        {suggestion.action}
                      </p>
                    </div>
                    
                    {suggestion.provider && (
                      <div className="flex items-center gap-2 pt-2 border-t border-gray-200 dark:border-gray-700">
                        <Badge variant="outline" className="text-xs">
                          {suggestion.provider.toUpperCase()}
                        </Badge>
                        {suggestion.instanceId && (
                          <Badge variant="outline" className="text-xs font-mono">
                            {suggestion.instanceId.length > 12 
                              ? suggestion.instanceId.substring(0, 12) + '...' 
                              : suggestion.instanceId}
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </ScrollArea>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
          Last updated: {lastRefresh.toLocaleTimeString()}
        </div>
      </div>
    </div>
  );
}