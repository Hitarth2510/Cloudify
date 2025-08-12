import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Zap, TrendingDown, Cpu, Database, HardDrive, Cloud } from 'lucide-react';
import aiSuggestionsData from '@/data/ai_suggestions.json';

interface AISuggestionsPanelProps {
  onShowToast: (message: string, type: 'success' | 'info' | 'warning' | 'error') => void;
  onUpdateSavings: (amount: number) => void;
  currentProvider?: string;
}

const providerIcons = {
  aws: '🟠',
  gcp: '🔵', 
  azure: '🔷'
};

const categoryIcons = {
  rightsizing: Cpu,
  optimization: TrendingDown,
  pricing: '💰',
  storage: HardDrive
};

export function AISuggestionsPanel({ onShowToast, onUpdateSavings, currentProvider = 'all' }: AISuggestionsPanelProps) {
  const [appliedSuggestions, setAppliedSuggestions] = useState<Set<string>>(new Set());

  // Filter suggestions based on current provider
  const filteredSuggestions = currentProvider === 'all' 
    ? aiSuggestionsData.suggestions
    : aiSuggestionsData.suggestions.filter(s => s.provider === currentProvider);

  const handleSimulateAction = (suggestion: any) => {
    if (appliedSuggestions.has(suggestion.id)) {
      onShowToast('This optimization has already been applied', 'info');
      return;
    }

    // Add to applied suggestions
    const newApplied = new Set(appliedSuggestions);
    newApplied.add(suggestion.id);
    setAppliedSuggestions(newApplied);

    // Update savings in parent component
    onUpdateSavings(suggestion.potential_savings);
    
    onShowToast(
      `Simulated: ${suggestion.title} - Projected savings: ${suggestion.currency}${suggestion.potential_savings.toLocaleString()}/mo`,
      'success'
    );
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getEffortColor = (effort: string) => {
    switch (effort) {
      case 'low': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'medium': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      case 'high': return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  return (
    <Card className="hover:shadow-lg transition-shadow duration-200">
      <CardHeader>
        <CardTitle className="flex items-center text-xl">
          <Zap className="mr-2 text-yellow-500" size={24} />
          🤖 AI Optimization Suggestions
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          AI-powered recommendations to optimize your cloud costs
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {filteredSuggestions.map((suggestion, index) => {
          const isApplied = appliedSuggestions.has(suggestion.id);
          const CategoryIcon = categoryIcons[suggestion.category as keyof typeof categoryIcons];
          
          return (
            <motion.div
              key={suggestion.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`p-4 rounded-lg border ${
                isApplied 
                  ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' 
                  : 'bg-card border-border hover:bg-accent/50'
              } transition-all duration-200`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-2">
                  {typeof CategoryIcon === 'string' ? (
                    <span className="text-lg">{CategoryIcon}</span>
                  ) : (
                    <CategoryIcon size={18} className="text-muted-foreground" />
                  )}
                  <span className="text-lg">{providerIcons[suggestion.provider as keyof typeof providerIcons]}</span>
                  <h4 className="font-semibold text-sm">{suggestion.title}</h4>
                </div>
                <div className="flex space-x-1">
                  <Badge className={getPriorityColor(suggestion.priority)} variant="secondary">
                    {suggestion.priority}
                  </Badge>
                  <Badge className={getEffortColor(suggestion.effort)} variant="secondary">
                    {suggestion.effort} effort
                  </Badge>
                </div>
              </div>
              
              <p className="text-sm text-muted-foreground mb-3">
                {suggestion.description}
              </p>
              
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-lg font-bold text-green-600 dark:text-green-400">
                      {suggestion.currency}{suggestion.potential_savings.toLocaleString()}/mo
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Confidence: {suggestion.confidence}%
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {suggestion.current_config} → {suggestion.recommended_config}
                  </div>
                </div>
                
                <Button
                  size="sm"
                  onClick={() => handleSimulateAction(suggestion)}
                  disabled={isApplied}
                  className={isApplied ? "bg-green-600 hover:bg-green-600" : ""}
                >
                  {isApplied ? '✅ Applied' : '🚀 Simulate Action'}
                </Button>
              </div>
            </motion.div>
          );
        })}
        
        {filteredSuggestions.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <Cloud size={48} className="mx-auto mb-4 opacity-50" />
            <p>No optimization suggestions available for {currentProvider.toUpperCase()}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}