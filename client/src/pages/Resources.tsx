import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useAppContext } from '@/contexts/AppContext';
import { mockCloudResources } from '@/lib/mockData';
import { CloudResource } from '@/types';

interface ResourcesProps {
  onShowToast: (message: string, type: 'success' | 'info' | 'warning' | 'error') => void;
}

export function Resources({ onShowToast }: ResourcesProps) {
  const { state } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const providerImages = {
    aws: 'https://images.unsplash.com/photo-1606868306217-dbf5046868d2?ixlib=rb-4.0.3&w=20&h=20&fit=crop',
    gcp: 'https://images.unsplash.com/photo-1590402494682-cd3fb53b1f70?ixlib=rb-4.0.3&w=20&h=20&fit=crop',
    azure: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?ixlib=rb-4.0.3&w=20&h=20&fit=crop',
  };

  const filteredResources = useMemo(() => {
    return mockCloudResources.filter(resource => {
      const matchesSearch = resource.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           resource.resourceId.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesProvider = state.currentProvider === 'all' || resource.provider === state.currentProvider;
      const matchesType = typeFilter === 'all' || resource.type.toLowerCase().includes(typeFilter.toLowerCase());
      const matchesStatus = statusFilter === 'all' || resource.status === statusFilter;
      
      return matchesSearch && matchesProvider && matchesType && matchesStatus;
    });
  }, [searchTerm, state.currentProvider, typeFilter, statusFilter]);

  const getStatusColor = (status: CloudResource['status']) => {
    switch (status) {
      case 'idle':
        return 'destructive';
      case 'oversized':
        return 'outline';
      case 'healthy':
        return 'default';
      default:
        return 'secondary';
    }
  };

  const getActionButton = (resource: CloudResource) => {
    if (resource.status === 'idle') {
      return (
        <Button
          variant="link"
          className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
          onClick={() => {
            onShowToast(`Simulation applied: Stopping ${resource.name} will save $${resource.monthlyCost}/month`, 'success');
          }}
        >
          Simulate Stop
        </Button>
      );
    }
    
    if (resource.status === 'oversized') {
      return (
        <Button
          variant="link"
          className="text-amber-600 hover:text-amber-900 dark:text-amber-400 dark:hover:text-amber-300"
          onClick={() => {
            const savings = Math.round(resource.monthlyCost * 0.5);
            onShowToast(`Simulation applied: Downsizing ${resource.name} will save $${savings}/month`, 'success');
          }}
        >
          Simulate Downsize
        </Button>
      );
    }
    
    return (
      <Button variant="link" className="text-muted-foreground cursor-not-allowed" disabled>
        No Action
      </Button>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-4">Cloud Resources</h1>
        
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={20} />
            <Input
              placeholder="Search resources..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="ec2">EC2</SelectItem>
              <SelectItem value="rds">RDS</SelectItem>
              <SelectItem value="storage">Storage</SelectItem>
              <SelectItem value="compute">Compute Engine</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="idle">Idle</SelectItem>
              <SelectItem value="oversized">Oversized</SelectItem>
              <SelectItem value="healthy">Healthy</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Resource</TableHead>
                  <TableHead>Provider</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>CPU %</TableHead>
                  <TableHead>Memory %</TableHead>
                  <TableHead>Monthly Cost</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredResources.map((resource, index) => (
                  <motion.tr
                    key={resource.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="hover:bg-muted/50"
                  >
                    <TableCell>
                      <div>
                        <div className="text-sm font-medium">{resource.name}</div>
                        <div className="text-sm text-muted-foreground">{resource.resourceId}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <img
                          src={providerImages[resource.provider]}
                          alt={resource.provider.toUpperCase()}
                          className="w-5 h-5 rounded mr-2"
                        />
                        {resource.provider.toUpperCase()}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">{resource.type}</TableCell>
                    <TableCell className="text-sm">
                      {resource.cpuUsage ? `${resource.cpuUsage}%` : 'N/A'}
                    </TableCell>
                    <TableCell className="text-sm">
                      {resource.memoryUsage ? `${resource.memoryUsage}%` : 'N/A'}
                    </TableCell>
                    <TableCell className="text-sm font-medium">
                      ${resource.monthlyCost}
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusColor(resource.status)}>
                        {resource.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {getActionButton(resource)}
                    </TableCell>
                  </motion.tr>
                ))}
              </TableBody>
            </Table>
            
            {filteredResources.length === 0 && (
              <div className="text-center py-12">
                <Filter className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium">No resources found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your search or filter criteria
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
