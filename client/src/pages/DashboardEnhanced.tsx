import { useAppContext } from '@/contexts/AppContext';
import PerformanceChart from '@/components/charts/PerformanceChart';
import CostChart from '@/components/charts/CostChart';
import ProviderChart from '@/components/charts/ProviderChart';
import NetworkChart from '@/components/charts/NetworkChart';
import AISidebar from '@/components/AISidebar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, DollarSign, Server, Network, Cpu } from 'lucide-react';

interface DashboardProps {
  onShowToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export function DashboardEnhanced({ onShowToast }: DashboardProps) {
  const { state } = useAppContext();

  // Mock KPI data - in a real app this would come from API
  const kpis = [
    {
      title: 'Monthly Cost',
      value: '₹2,45,890',
      change: '+12.5%',
      trend: 'up' as const,
      icon: DollarSign,
      description: 'Total cloud spending this month'
    },
    {
      title: 'Active Instances',
      value: '127',
      change: '-3.2%',
      trend: 'down' as const,
      icon: Server,
      description: 'Running cloud instances'
    },
    {
      title: 'Avg CPU Usage',
      value: '67.3%',
      change: '+5.1%',
      trend: 'up' as const,
      icon: Cpu,
      description: 'Average CPU utilization'
    },
    {
      title: 'Network Traffic',
      value: '1.2 TB',
      change: '+8.7%',
      trend: 'up' as const,
      icon: Network,
      description: 'Monthly data transfer'
    }
  ];

  return (
    <div className="flex h-[calc(100vh-4rem)]">
      {/* Main Dashboard Content */}
      <div className="flex-1 p-6 overflow-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Cloud Cost Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Real-time insights and AI-powered optimization recommendations
          </p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {kpis.map((kpi, index) => (
            <Card key={index} className="border border-gray-200 dark:border-gray-700">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  {kpi.title}
                </CardTitle>
                <kpi.icon className="h-4 w-4 text-gray-600 dark:text-gray-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {kpi.value}
                </div>
                <div className="flex items-center space-x-2 mt-2">
                  <Badge 
                    variant={kpi.trend === 'up' ? 'destructive' : 'default'}
                    className="text-xs"
                  >
                    {kpi.trend === 'up' ? (
                      <TrendingUp className="h-3 w-3 mr-1" />
                    ) : (
                      <TrendingDown className="h-3 w-3 mr-1" />
                    )}
                    {kpi.change}
                  </Badge>
                </div>
                <CardDescription className="mt-2 text-xs">
                  {kpi.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <PerformanceChart />
          <CostChart />
          <ProviderChart />
          <NetworkChart />
        </div>
      </div>

      {/* AI Sidebar */}
      <AISidebar />
    </div>
  );
}