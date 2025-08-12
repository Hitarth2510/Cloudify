import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Play, Square, Maximize2, Trash2, AlertCircle } from 'lucide-react';
import resourcesData from '@/data/resources.json';

interface ResourcesTableEnhancedProps {
  currentProvider: string;
  onSecureAction: (action: string, resourceName: string, resourceType: string) => void;
  onShowToast: (message: string, type: 'success' | 'info' | 'warning' | 'error') => void;
}

export function ResourcesTableEnhanced({ 
  currentProvider, 
  onSecureAction, 
  onShowToast 
}: ResourcesTableEnhancedProps) {
  const [refreshing, setRefreshing] = useState(false);

  // Filter resources based on current provider
  const getFilteredResources = () => {
    if (currentProvider === 'all') {
      return [
        ...resourcesData.resources.aws,
        ...resourcesData.resources.gcp,
        ...resourcesData.resources.azure
      ];
    }
    return resourcesData.resources[currentProvider as keyof typeof resourcesData.resources] || [];
  };

  const filteredResources = getFilteredResources();

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'running':
      case 'active':
      case 'online':
      case 'available':
      case 'runnable':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'stopped':
      case 'inactive':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getOptimizationColor = (score: number) => {
    if (score >= 70) return 'text-green-600 dark:text-green-400';
    if (score >= 40) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getActionIcon = (action: string) => {
    switch (action.toLowerCase()) {
      case 'stop':
        return <Square className="w-4 h-4" />;
      case 'start':
        return <Play className="w-4 h-4" />;
      case 'resize':
        return <Maximize2 className="w-4 h-4" />;
      case 'delete':
        return <Trash2 className="w-4 h-4" />;
      default:
        return <AlertCircle className="w-4 h-4" />;
    }
  };

  const getActionColor = (action: string) => {
    switch (action.toLowerCase()) {
      case 'stop':
      case 'delete':
        return 'border-red-200 text-red-700 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/20';
      case 'resize':
      case 'optimize':
        return 'border-yellow-200 text-yellow-700 hover:bg-yellow-50 dark:border-yellow-800 dark:text-yellow-400 dark:hover:bg-yellow-900/20';
      case 'start':
        return 'border-green-200 text-green-700 hover:bg-green-50 dark:border-green-800 dark:text-green-400 dark:hover:bg-green-900/20';
      default:
        return 'border-blue-200 text-blue-700 hover:bg-blue-50 dark:border-blue-800 dark:text-blue-400 dark:hover:bg-blue-900/20';
    }
  };

  const handleQuickRefresh = async () => {
    setRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setRefreshing(false);
    onShowToast('Resource data refreshed successfully', 'success');
  };

  return (
    <Card className="hover:shadow-lg transition-shadow duration-200">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center">
          🗄️ Resources Overview
          <Badge variant="secondary" className="ml-2">
            {filteredResources.length} resources
          </Badge>
        </CardTitle>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={handleQuickRefresh}
          disabled={refreshing}
          className="min-w-[100px]"
        >
          {refreshing ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="mr-2"
            >
              ⏳
            </motion.div>
          ) : null}
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </Button>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Resource</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Monthly Cost</TableHead>
                <TableHead>CPU %</TableHead>
                <TableHead>Score</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredResources.map((resource, index) => (
                <motion.tr
                  key={resource.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="hover:bg-muted/50"
                >
                  <TableCell>
                    <div>
                      <div className="font-medium">{resource.name}</div>
                      <div className="text-sm text-muted-foreground">{resource.size}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{resource.type}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(resource.status)}>
                      {resource.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-mono">
                    ${resource.monthly_cost.toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <div className="w-12 h-2 bg-gray-200 rounded-full dark:bg-gray-700">
                        <div 
                          className={`h-2 rounded-full ${
                            resource.cpu_usage > 80 ? 'bg-red-500' :
                            resource.cpu_usage > 50 ? 'bg-yellow-500' : 'bg-green-500'
                          }`}
                          style={{ width: `${Math.min(resource.cpu_usage, 100)}%` }}
                        />
                      </div>
                      <span className="text-sm">{resource.cpu_usage}%</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className={`font-medium ${getOptimizationColor(resource.optimization_score)}`}>
                      {resource.optimization_score}/100
                    </span>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onSecureAction(resource.suggested_action, resource.name, resource.type)}
                      className={`${getActionColor(resource.suggested_action)} transition-colors`}
                    >
                      {getActionIcon(resource.suggested_action)}
                      <span className="ml-1">{resource.suggested_action}</span>
                    </Button>
                  </TableCell>
                </motion.tr>
              ))}
            </TableBody>
          </Table>
        </div>

        {filteredResources.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <AlertCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No resources found for {currentProvider === 'all' ? 'any provider' : currentProvider.toUpperCase()}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}