import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { PiggyBank, AlertCircle, Filter } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAppContext } from '@/contexts/AppContext';
import { mockSuggestions } from '@/lib/mockData';
import { Suggestion } from '@/types';

interface SuggestionsProps {
  onShowToast: (message: string, type: 'success' | 'info' | 'warning' | 'error') => void;
}

export function Suggestions({ onShowToast }: SuggestionsProps) {
  const { state } = useAppContext();
  const [providerFilter, setProviderFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [sortBy, setSortBy] = useState('savings');

  const filteredSuggestions = useMemo(() => {
    let filtered = mockSuggestions.filter(suggestion => {
      const matchesProvider = providerFilter === 'all' || suggestion.provider === providerFilter;
      const matchesSeverity = severityFilter === 'all' || suggestion.severity === severityFilter;
      const matchesCurrentProvider = state.currentProvider === 'all' || suggestion.provider === state.currentProvider;
      
      return matchesProvider && matchesSeverity && matchesCurrentProvider;
    });

    // Sort suggestions
    switch (sortBy) {
      case 'savings':
        filtered.sort((a, b) => b.projectedSavings - a.projectedSavings);
        break;
      case 'priority':
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        filtered.sort((a, b) => priorityOrder[b.severity] - priorityOrder[a.severity]);
        break;
      case 'date':
        // For demo, just reverse the array
        filtered.reverse();
        break;
    }

    return filtered;
  }, [providerFilter, severityFilter, sortBy, state.currentProvider]);

  const getSeverityColor = (severity: Suggestion['severity']) => {
    switch (severity) {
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

  const getSeverityBorderColor = (severity: Suggestion['severity']) => {
    switch (severity) {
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

  const handleSimulate = (suggestion: Suggestion) => {
    onShowToast(`Suggestion simulated! Projected savings: $${suggestion.projectedSavings}/month`, 'success');
  };

  const handleApply = (suggestion: Suggestion) => {
    onShowToast('Suggestion marked as applied. This will take effect in the next billing cycle.', 'success');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-4">AI-Powered Suggestions</h1>
        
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
              <SelectItem value="date">Sort by Date</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={severityFilter} onValueChange={setSeverityFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="All Severity" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Severity</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-4">
        {filteredSuggestions.map((suggestion, index) => (
          <motion.div
            key={suggestion.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className={`border-l-4 ${getSeverityBorderColor(suggestion.severity)}`}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <Badge variant={getSeverityColor(suggestion.severity)} className="mr-2">
                        {suggestion.severity} Priority
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {suggestion.provider.toUpperCase()}
                      </span>
                    </div>
                    
                    <h3 className="text-lg font-medium mb-2">{suggestion.title}</h3>
                    <p className="text-muted-foreground mb-4">{suggestion.description}</p>
                    
                    <div className="flex items-center text-emerald-600 dark:text-emerald-400 font-medium">
                      <PiggyBank className="mr-2" size={16} />
                      Projected savings: ${suggestion.projectedSavings}/month
                    </div>
                  </div>
                  
                  <div className="flex space-x-2 ml-4">
                    <Button onClick={() => handleSimulate(suggestion)}>
                      Simulate
                    </Button>
                    <Button variant="default" onClick={() => handleApply(suggestion)}>
                      Mark as Applied
                    </Button>
                    <Button variant="outline">
                      View Impact
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
        
        {filteredSuggestions.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <AlertCircle className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium">No suggestions right now</h3>
            <p className="text-muted-foreground">
              {state.currentProvider === 'all' 
                ? "Your cloud looks healthy! Try adjusting the filters to see more suggestions."
                : `No suggestions found for ${state.currentProvider.toUpperCase()}. Try selecting 'All Providers' to see more.`
              }
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
