import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Server, 
  Activity,
  Clock,
  Shield,
  Zap
} from 'lucide-react';

interface KPIMetrics {
  totalCost: number;
  totalInstances: number;
  avgCpuUsage: number;
  avgMemoryUsage: number;
  monthlyProjection: number;
  costChange: number;
}

interface DashboardHeaderProps {
  metrics: KPIMetrics;
  isStreaming: boolean;
  connectedProviders: string[];
}

export function DashboardHeader({ metrics, isStreaming, connectedProviders }: DashboardHeaderProps) {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatCurrency = (amount: number) => 
    `₹${amount.toLocaleString('en-IN')}`;

  const formatTime = (date: Date) => 
    date.toLocaleString('en-IN', { 
      timeZone: 'Asia/Kolkata',
      hour12: false,
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });

  const kpiCards = [
    {
      title: 'Monthly Cost',
      value: formatCurrency(metrics.totalCost),
      change: metrics.costChange,
      icon: DollarSign,
      trend: metrics.costChange > 0 ? 'up' : 'down'
    },
    {
      title: 'Active Instances',
      value: metrics.totalInstances.toString(),
      change: 0,
      icon: Server,
      trend: 'neutral' as const
    },
    {
      title: 'Avg CPU Usage',
      value: `${metrics.avgCpuUsage.toFixed(1)}%`,
      change: 0,
      icon: Activity,
      trend: metrics.avgCpuUsage > 80 ? 'up' : metrics.avgCpuUsage < 50 ? 'down' : 'neutral' as const
    },
    {
      title: 'Monthly Projection',
      value: formatCurrency(metrics.monthlyProjection),
      change: 0,
      icon: TrendingUp,
      trend: 'neutral' as const
    }
  ];

  return (
    <div className="space-y-6">
      {/* Status Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Cost Optimization Dashboard
          </h1>
          <Badge variant={isStreaming ? "default" : "secondary"} className="flex items-center space-x-1">
            <div className={`w-2 h-2 rounded-full ${isStreaming ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
            <span>{isStreaming ? 'Live' : 'Static'}</span>
          </Badge>
        </div>
        
        <div className="flex items-center space-x-4">
          {/* Time Zone Indicator */}
          <Badge variant="outline" className="flex items-center space-x-2">
            <Clock className="w-3 h-3" />
            <span>IST (UTC+5:30) • {formatTime(currentTime)}</span>
          </Badge>
          
          {/* Sandbox Mode Indicator */}
          <Badge variant="outline" className="flex items-center space-x-2 bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
            <Shield className="w-3 h-3 text-green-600" />
            <span className="text-green-700 dark:text-green-300">Sandbox Mode</span>
          </Badge>
          
          {/* Streaming Indicator */}
          {isStreaming && (
            <Badge variant="outline" className="flex items-center space-x-2 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
              <Zap className="w-3 h-3 text-blue-600" />
              <span className="text-blue-700 dark:text-blue-300">Live every 5s</span>
            </Badge>
          )}
        </div>
      </div>

      {/* Connected Providers */}
      {connectedProviders.length > 0 && (
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-600 dark:text-gray-400">Connected:</span>
          {connectedProviders.map(provider => (
            <Badge key={provider} variant="secondary" className="text-xs">
              {provider.toUpperCase()}
            </Badge>
          ))}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpiCards.map((kpi, index) => {
          const Icon = kpi.icon;
          const isPositive = kpi.trend === 'up';
          const isNegative = kpi.trend === 'down';
          
          return (
            <motion.div
              key={kpi.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                        {kpi.title}
                      </p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                        {kpi.value}
                      </p>
                      {kpi.change !== 0 && (
                        <div className={`flex items-center mt-2 text-sm ${
                          isPositive ? 'text-red-600' : isNegative ? 'text-green-600' : 'text-gray-600'
                        }`}>
                          {isPositive ? (
                            <TrendingUp className="w-4 h-4 mr-1" />
                          ) : isNegative ? (
                            <TrendingDown className="w-4 h-4 mr-1" />
                          ) : null}
                          <span>{Math.abs(kpi.change).toFixed(1)}%</span>
                        </div>
                      )}
                    </div>
                    <div className={`p-3 rounded-full ${
                      isPositive 
                        ? 'bg-red-100 dark:bg-red-900/20' 
                        : isNegative 
                        ? 'bg-green-100 dark:bg-green-900/20'
                        : 'bg-blue-100 dark:bg-blue-900/20'
                    }`}>
                      <Icon className={`w-6 h-6 ${
                        isPositive 
                          ? 'text-red-600' 
                          : isNegative 
                          ? 'text-green-600'
                          : 'text-blue-600'
                      }`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}