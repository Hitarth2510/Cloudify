export interface User {
  id: string;
  username: string;
  email: string;
  companyName?: string;
  monthlyBudget?: number;
  selectedProvider?: string;
  role: string; // Add role field for authentication
}

export interface CloudResource {
  id: string;
  name: string;
  provider: 'aws' | 'gcp' | 'azure';
  type: string;
  resourceId: string;
  cpuUsage?: number;
  memoryUsage?: number;
  monthlyCost: number;
  status: 'idle' | 'oversized' | 'healthy';
  lastActiveDays?: number;
}

export interface Suggestion {
  id: string;
  title: string;
  description: string;
  suggestionType: 'terminate' | 'downsize' | 'optimize';
  projectedSavings: number;
  severity: 'high' | 'medium' | 'low';
  provider: 'aws' | 'gcp' | 'azure';
  isApplied: boolean;
  isSimulated: boolean;
  resourceId?: string;
}

export interface CostHistory {
  id: string;
  date: Date;
  totalCost: number;
  awsCost?: number;
  gcpCost?: number;
  azureCost?: number;
}

export type CloudProvider = 'all' | 'aws' | 'gcp' | 'azure';

export interface AppState {
  user: User | null;
  currentProvider: CloudProvider;
  optimizationsApplied: boolean;
  isDarkMode: boolean;
  isAuthenticated: boolean;
  cloudApiConnected: boolean;
  showAuthModal: boolean;
  showOnboardingModal: boolean;
  lastScenario: { scenario: 'idle-ec2' | 'oversized-db' | 'budget-alert'; timestamp: number } | null;
}
