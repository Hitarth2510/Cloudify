import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { PiggyBank, AlertCircle, Filter, Loader2, RefreshCw } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAppContext } from '@/contexts/AppContext';
import { useQuery, useQueryClient } from '@tanstack/react-query';

interface AISuggestion {
  type: 'cost' | 'performance' | 'security' | 'efficiency';
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  potentialSavings: number; // in INR
  action: string;
  provider?: string;
  instanceId?: string;
}

interface SuggestionsData {
  suggestions: AISuggestion[];
  metricsData?: {
    totalInstances: number;
    totalCostINR: number;
    avgCpuUsage: number;
    avgMemoryUsage: number;
    timeRange: string;
  };
  generatedAt: string;
}

interface SuggestionsProps {
  onShowToast: (message: string, type: 'success' | 'info' | 'warning' | 'error') => void;
}

export function Suggestions({ onShowToast }: SuggestionsProps) {
  const { state } = useAppContext();
  const queryClient = useQueryClient();
  const [providerFilter, setProviderFilter] = useState('all');
  const [impactFilter, setImpactFilter] = useState('all');
  const [sortBy, setSortBy] = useState('savings');

  // Fetch AI suggestions from the API
  const { data: suggestionsData, isLoading, error, refetch } = useQuery<SuggestionsData>({
    queryKey: ['/api/ai/suggestions'],
    enabled: !!state.user?.id
  });

  const suggestions: AISuggestion[] = suggestionsData?.suggestions || [];

  const filteredSuggestions = useMemo(() => {
    let filtered = suggestions.filter(suggestion => {
      const matchesProvider = providerFilter === 'all' || suggestion.provider === providerFilter;
      const matchesImpact = impactFilter === 'all' || suggestion.impact === impactFilter;
      const matchesCurrentProvider = state.currentProvider === 'all' || suggestion.provider === state.currentProvider;
      
      return matchesProvider && matchesImpact && matchesCurrentProvider;
    });

    // Sort suggestions
    switch (sortBy) {
      case 'savings':
        filtered.sort((a, b) => b.potentialSavings - a.potentialSavings);
        break;
      case 'priority':
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        filtered.sort((a, b) => priorityOrder[b.impact] - priorityOrder[a.impact]);
        break;
      case 'type':
        filtered.sort((a, b) => a.type.localeCompare(b.type));
        break;
    }

    return filtered;
  }, [suggestions, providerFilter, impactFilter, sortBy, state.currentProvider]);

  const getImpactColor = (impact: AISuggestion['impact']) => {
    switch (impact) {
      case 'high':
        return 'destructive';
      case 'medium':
        return 'outline';
      case 'low':
        return 'secondary';
      default:
        return 'secondary';
    }
  };

  const getImpactBorderColor = (impact: AISuggestion['impact']) => {
    switch (impact) {
      case 'high':
        return 'border-l-red-500';
      case 'medium':
        return 'border-l-amber-500';
      case 'low':
        return 'border-l-blue-500';
      default:
        return 'border-l-gray-500';
    }
  };

  const getTypeColor = (type: AISuggestion['type']) => {
    switch (type) {
      case 'cost':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'performance':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'security':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'efficiency':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const handleSimulate = (suggestion: AISuggestion) => {
    onShowToast(`Suggestion simulated! Projected savings: ₹${suggestion.potentialSavings.toLocaleString()}/month`, 'success');
  };

  const handleApply = (suggestion: AISuggestion) => {
    onShowToast('Suggestion marked as applied. This will take effect in the next billing cycle.', 'success');
  };

  const handleRefresh = () => {
    refetch();
    onShowToast('Refreshing AI suggestions...', 'info');
  };

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">
          <AlertCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
          <h3 className="text-lg font-medium text-red-700 dark:text-red-400">Failed to load AI suggestions</h3>
          <p className="text-muted-foreground">
            There was an error loading your optimization suggestions. Please try again.
          </p>
          <Button onClick={handleRefresh} className="mt-4">
            <RefreshCw className="w-4 h-4 mr-2" />
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold">AI-Powered Cost Optimization</h1>
            <p className="text-muted-foreground">
              Intelligent suggestions powered by Gemini AI to reduce your cloud costs
            </p>
          </div>
          <Button onClick={handleRefresh} disabled={isLoading} className="ml-4">
            <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <Select value={providerFilter} onValueChange={setProviderFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="All Providers" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Providers</SelectItem>
              <SelectItem value="aws">AWS</SelectItem>
              <SelectItem value="gcp">GCP</SelectItem>
              <SelectItem value="azure">Azure</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="savings">Sort by Savings</SelectItem>
              <SelectItem value="priority">Sort by Priority</SelectItem>
              <SelectItem value="type">Sort by Type</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={impactFilter} onValueChange={setImpactFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="All Impact" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Impact</SelectItem>
              <SelectItem value="high">High Impact</SelectItem>
              <SelectItem value="medium">Medium Impact</SelectItem>
              <SelectItem value="low">Low Impact</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {suggestionsData?.metricsData && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardContent className="p-4">
                <div className="text-2xl font-bold text-green-600">₹{suggestionsData.metricsData.totalCostINR.toLocaleString()}</div>
                <p className="text-sm text-muted-foreground">Total Monthly Cost</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-2xl font-bold">{suggestionsData.metricsData.totalInstances}</div>
                <p className="text-sm text-muted-foreground">Active Instances</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-2xl font-bold">{suggestionsData.metricsData.avgCpuUsage}%</div>
                <p className="text-sm text-muted-foreground">Avg CPU Usage</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-2xl font-bold">{suggestionsData.metricsData.avgMemoryUsage}%</div>
                <p className="text-sm text-muted-foreground">Avg Memory Usage</p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="p-6">
              <div className="flex items-center space-x-4">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                <div className="space-y-2 flex-1">
                  <div className="h-4 bg-muted rounded animate-pulse" />
                  <div className="h-3 bg-muted rounded animate-pulse w-3/4" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredSuggestions.map((suggestion, index) => (
            <motion.div
              key={`${suggestion.title}-${index}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className={`border-l-4 ${getImpactBorderColor(suggestion.impact)}`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center mb-3 gap-2">
                        <Badge variant={getImpactColor(suggestion.impact)}>
                          {suggestion.impact} Impact
                        </Badge>
                        <Badge className={getTypeColor(suggestion.type)}>
                          {suggestion.type}
                        </Badge>
                        {suggestion.provider && (
                          <span className="text-sm text-muted-foreground">
                            {suggestion.provider.toUpperCase()}
                          </span>
                        )}
                      </div>
                      
                      <h3 className="text-lg font-medium mb-2">{suggestion.title}</h3>
                      <p className="text-muted-foreground mb-4">{suggestion.description}</p>
                      
                      <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg mb-3">
                        <div className="flex items-center text-green-700 dark:text-green-400 font-medium">
                          <PiggyBank className="mr-2" size={16} />
                          Potential monthly savings: ₹{suggestion.potentialSavings.toLocaleString()}
                        </div>
                      </div>

                      <div className="text-sm text-muted-foreground">
                        <strong>Action:</strong> {suggestion.action}
                      </div>
                    </div>
                    
                    <div className="flex flex-col space-y-2 ml-4">
                      <Button onClick={() => handleSimulate(suggestion)} size="sm">
                        Simulate
                      </Button>
                      <Button variant="default" onClick={() => handleApply(suggestion)} size="sm">
                        Apply
                      </Button>
                      <Button variant="outline" size="sm">
                        Details
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}

          {!isLoading && filteredSuggestions.length === 0 && suggestions.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12"
            >
              <AlertCircle className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium">No suggestions available</h3>
              <p className="text-muted-foreground mb-4">
                We need more metrics data to generate AI-powered suggestions. 
                Make sure your cloud resources are connected and generating data.
              </p>
              <Button onClick={handleRefresh}>
                <RefreshCw className="w-4 h-4 mr-2" />
                Check Again
              </Button>
            </motion.div>
          )}

          {!isLoading && filteredSuggestions.length === 0 && suggestions.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12"
            >
              <Filter className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium">No suggestions match your filters</h3>
              <p className="text-muted-foreground">
                Try adjusting the filters to see more suggestions, or clear all filters to view everything.
              </p>
              <Button onClick={() => {
                setProviderFilter('all');
                setImpactFilter('all');
                setSortBy('savings');
              }} className="mt-4">
                Clear Filters
              </Button>
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
}