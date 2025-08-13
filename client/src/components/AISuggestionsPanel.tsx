import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { 
  Brain, 
  TrendingDown, 
  Server, 
  DollarSign, 
  ChevronDown, 
  ChevronUp,
  Lightbulb,
  Target,
  Zap,
  CheckCircle,
  RefreshCw
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';

interface AISuggestion {
  type: 'cost' | 'performance' | 'security' | 'efficiency';
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  potentialSavings: number;
  action: string;
  provider?: string;
  instanceId?: string;
}

interface SuggestionsResponse {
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

interface AISuggestionsPanelProps {
  userId?: string;
}

const IMPACT_COLORS = {
  high: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300',
  medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300',
  low: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300'
};

const TYPE_ICONS = {
  cost: DollarSign,
  performance: TrendingDown,
  security: CheckCircle,
  efficiency: Zap
};

export function AISuggestionsPanel({ userId }: AISuggestionsPanelProps) {
  const [expandedSuggestions, setExpandedSuggestions] = useState<Set<number>>(new Set());
  const [appliedSuggestions, setAppliedSuggestions] = useState<Set<number>>(new Set());

  const { data: suggestionsData, isLoading, error, refetch } = useQuery<SuggestionsResponse>({
    queryKey: ['/api/ai/suggestions', userId],
    enabled: !!userId,
    refetchInterval: 30000, // Refresh every 30 seconds
    staleTime: 15000
  });

  const suggestions: AISuggestion[] = suggestionsData?.suggestions || [];
  const metricsContext = suggestionsData?.metricsData;

  const toggleExpanded = (index: number) => {
    const newExpanded = new Set(expandedSuggestions);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedSuggestions(newExpanded);
  };

  const applySuggestion = (index: number) => {
    setAppliedSuggestions(prev => new Set([...Array.from(prev), index]));
    // Here you would typically make an API call to apply the suggestion
    // For demo purposes, we'll just mark it as applied
  };

  const totalPotentialSavings = suggestions.reduce((total, suggestion) => 
    total + suggestion.potentialSavings, 0
  );

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Brain className="w-5 h-5" />
            <span>AI Optimization Suggestions</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-32">
            <RefreshCw className="w-6 h-6 animate-spin text-blue-500" />
            <span className="ml-2 text-gray-600 dark:text-gray-400">
              Analyzing your infrastructure...
            </span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Brain className="w-5 h-5" />
            <span>AI Optimization Suggestions</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center text-red-600 dark:text-red-400">
            <p>Failed to load AI suggestions</p>
            <Button 
              variant="outline" 
              size="sm" 
              className="mt-2"
              onClick={() => refetch()}
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Brain className="w-5 h-5 text-blue-600" />
            <span>AI Optimization Suggestions</span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            className="h-8"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
        </CardTitle>
        <CardDescription>
          {metricsContext && (
            <div className="text-sm space-y-1">
              <p>
                Analyzed {metricsContext.totalInstances} instances • 
                Est. save ₹{totalPotentialSavings.toLocaleString('en-IN')}/month
              </p>
              <p className="text-xs text-gray-500">
                Based on last {metricsContext.timeRange} of usage data
              </p>
            </div>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {suggestions.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <Lightbulb className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No optimization suggestions available</p>
            <p className="text-sm">Your infrastructure is running efficiently!</p>
          </div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence>
              {suggestions.map((suggestion, index) => {
                const isExpanded = expandedSuggestions.has(index);
                const isApplied = appliedSuggestions.has(index);
                const TypeIcon = TYPE_ICONS[suggestion.type];
                
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                    className={`border rounded-lg p-4 ${
                      isApplied 
                        ? 'bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-800' 
                        : 'border-gray-200 dark:border-gray-700'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <TypeIcon className="w-5 h-5 text-blue-600" />
                          <h4 className="font-medium text-gray-900 dark:text-white">
                            {suggestion.title}
                          </h4>
                          <Badge className={IMPACT_COLORS[suggestion.impact]}>
                            {suggestion.impact} impact
                          </Badge>
                          {suggestion.potentialSavings > 0 && (
                            <Badge variant="outline" className="text-green-600">
                              ₹{suggestion.potentialSavings.toLocaleString('en-IN')}/mo
                            </Badge>
                          )}
                        </div>
                        
                        <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                          {suggestion.description}
                        </p>

                        {isExpanded && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="border-t pt-3 mt-3"
                          >
                            <div className="space-y-2">
                              <div>
                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                  Recommended Action:
                                </span>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                  {suggestion.action}
                                </p>
                              </div>
                              
                              {(suggestion.provider || suggestion.instanceId) && (
                                <div className="flex space-x-4 text-sm">
                                  {suggestion.provider && (
                                    <div>
                                      <span className="font-medium">Provider:</span>
                                      <span className="ml-1 text-gray-600 dark:text-gray-400">
                                        {suggestion.provider.toUpperCase()}
                                      </span>
                                    </div>
                                  )}
                                  {suggestion.instanceId && (
                                    <div>
                                      <span className="font-medium">Instance:</span>
                                      <span className="ml-1 text-gray-600 dark:text-gray-400 font-mono text-xs">
                                        {suggestion.instanceId}
                                      </span>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </div>
                      
                      <div className="flex items-center space-x-2 ml-4">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleExpanded(index)}
                          className="h-8 w-8 p-0"
                        >
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </Button>
                        
                        {!isApplied ? (
                          <Button
                            size="sm"
                            onClick={() => applySuggestion(index)}
                            className="h-8"
                          >
                            <Target className="w-4 h-4 mr-1" />
                            Apply
                          </Button>
                        ) : (
                          <Badge variant="outline" className="text-green-600">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Applied
                          </Badge>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
            
            {totalPotentialSavings > 0 && (
              <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-blue-900 dark:text-blue-100">
                      Total Potential Savings
                    </h4>
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                      Implementing all suggestions could save
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-blue-900 dark:text-blue-100">
                      ₹{totalPotentialSavings.toLocaleString('en-IN')}
                    </div>
                    <div className="text-sm text-blue-700 dark:text-blue-300">
                      per month
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}