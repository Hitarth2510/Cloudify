import { CloudResource, Suggestion, CostHistory } from '@/types';

// Mock data for demo purposes as specified in requirements
export const mockCostHistory: CostHistory[] = Array.from({ length: 30 }, (_, i) => {
  const date = new Date();
  date.setDate(date.getDate() - (29 - i));
  
  const baseCost = 11000 + (i * 60) + (Math.random() * 400 - 200);
  return {
    id: `cost-${i}`,
    date,
    totalCost: Math.max(baseCost, 9000),
    awsCost: Math.max(baseCost * 0.6, 5400),
    gcpCost: Math.max(baseCost * 0.25, 2250),
    azureCost: Math.max(baseCost * 0.15, 1350),
  };
});

export const mockCloudResources: CloudResource[] = [
  {
    id: 'resource-1',
    name: 'web-server-01',
    provider: 'aws',
    type: 'EC2 t3.medium',
    resourceId: 'i-0ab123def456',
    cpuUsage: 2,
    memoryUsage: 15,
    monthlyCost: 147,
    status: 'idle',
    lastActiveDays: 7,
  },
  {
    id: 'resource-2',
    name: 'db-primary',
    provider: 'aws',
    type: 'RDS db.r5.xlarge',
    resourceId: 'db-cluster-01',
    cpuUsage: 25,
    memoryUsage: 28,
    monthlyCost: 892,
    status: 'oversized',
    lastActiveDays: 1,
  },
  {
    id: 'resource-3',
    name: 'api-server',
    provider: 'gcp',
    type: 'Compute Engine n1-standard-4',
    resourceId: 'vm-prod-001',
    cpuUsage: 78,
    memoryUsage: 65,
    monthlyCost: 324,
    status: 'healthy',
    lastActiveDays: 0,
  },
  {
    id: 'resource-4',
    name: 'storage-bucket',
    provider: 'azure',
    type: 'Blob Storage Premium',
    resourceId: 'storage-prod-001',
    cpuUsage: undefined,
    memoryUsage: undefined,
    monthlyCost: 156,
    status: 'idle',
    lastActiveDays: 30,
  },
  {
    id: 'resource-5',
    name: 'load-balancer',
    provider: 'aws',
    type: 'ALB Application Load Balancer',
    resourceId: 'alb-prod-01',
    cpuUsage: 45,
    memoryUsage: undefined,
    monthlyCost: 89,
    status: 'healthy',
    lastActiveDays: 0,
  },
  {
    id: 'resource-6',
    name: 'cache-cluster',
    provider: 'gcp',
    type: 'Cloud Memorystore Redis',
    resourceId: 'redis-cluster-01',
    cpuUsage: 12,
    memoryUsage: 34,
    monthlyCost: 234,
    status: 'oversized',
    lastActiveDays: 1,
  },
];

export const mockSuggestions: Suggestion[] = [
  {
    id: 'suggestion-1',
    title: 'Terminate idle EC2 instance (i-0ab123def456)',
    description: 'This instance has been idle for 7 days with CPU usage under 2%. Last activity detected on March 15th.',
    suggestionType: 'terminate',
    projectedSavings: 147,
    severity: 'high',
    provider: 'aws',
    isApplied: false,
    isSimulated: false,
    resourceId: 'resource-1',
  },
  {
    id: 'suggestion-2',
    title: 'Downsize RDS instance (db-cluster-01)',
    description: 'Current utilization is 28% CPU and 25% memory. You can safely downgrade from db.r5.xlarge to db.r5.large.',
    suggestionType: 'downsize',
    projectedSavings: 447,
    severity: 'medium',
    provider: 'aws',
    isApplied: false,
    isSimulated: false,
    resourceId: 'resource-2',
  },
  {
    id: 'suggestion-3',
    title: 'Remove unused persistent disks',
    description: 'Found 3 unattached persistent disks that haven\'t been used in 30+ days. Consider backing up data and removing them.',
    suggestionType: 'terminate',
    projectedSavings: 156,
    severity: 'low',
    provider: 'azure',
    isApplied: false,
    isSimulated: false,
    resourceId: 'resource-4',
  },
  {
    id: 'suggestion-4',
    title: 'Optimize Redis cache sizing',
    description: 'Memory utilization is consistently below 35%. Consider downsizing to save costs while maintaining performance.',
    suggestionType: 'downsize',
    projectedSavings: 78,
    severity: 'medium',
    provider: 'gcp',
    isApplied: false,
    isSimulated: false,
    resourceId: 'resource-6',
  },
];

export const mockUser = {
  id: 'user-demo',
  username: 'demo',
  email: 'demo@cloudify.com',
  companyName: 'Demo Company',
  monthlyBudget: 15000,
  selectedProvider: 'aws',
};

// Calculate totals for KPI cards
export const calculateTotals = (resources: CloudResource[], optimizationsApplied: boolean) => {
  const totalSpend = resources.reduce((sum, r) => sum + r.monthlyCost, 0);
  const projectedSavings = mockSuggestions.reduce((sum, s) => sum + s.projectedSavings, 0);
  
  return {
    totalSpend: optimizationsApplied ? totalSpend - projectedSavings : totalSpend,
    projectedSavings: optimizationsApplied ? 0 : projectedSavings,
    healthScore: optimizationsApplied ? 92 : 73,
    activeAlerts: optimizationsApplied ? 2 : 7,
  };
};
