import { motion } from 'framer-motion';
import { DollarSign, PiggyBank, Activity, Bell, Search, Download, Calculator, TrendingUp, TrendingDown } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useAppContext } from '@/contexts/AppContext';
import { mockCostHistory, mockCloudResources, calculateTotals } from '@/lib/mockData';

interface DashboardProps {
  onShowToast: (message: string, type: 'success' | 'info' | 'warning' | 'error') => void;
}

export function Dashboard({ onShowToast }: DashboardProps) {
  const { state, dispatch } = useAppContext();
  
  const totals = calculateTotals(mockCloudResources, state.optimizationsApplied);
  
  // Filter cost data based on selected provider
  const chartData = mockCostHistory.slice(-10).map(entry => ({
    date: entry.date.getDate(),
    cost: state.currentProvider === 'all' ? entry.totalCost :
          state.currentProvider === 'aws' ? entry.awsCost! :
          state.currentProvider === 'gcp' ? entry.gcpCost! :
          entry.azureCost!,
  }));

  const handleOptimizationToggle = (checked: boolean) => {
    dispatch({ type: 'TOGGLE_OPTIMIZATIONS' });
    if (checked) {
      onShowToast('Optimizations applied! Projected savings: $2,341/month', 'success');
    } else {
      onShowToast('Optimizations removed. Showing current state.', 'info');
    }
  };

  const kpiCards = [
    {
      title: 'Total Monthly Spend',
      value: `$${totals.totalSpend.toLocaleString()}`,
      change: '+23% vs last month',
      icon: DollarSign,
      color: 'bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400',
      trend: 'up'
    },
    {
      title: 'Projected Savings (if applied)',
      value: `$${totals.projectedSavings.toLocaleString()}`,
      change: '18% potential reduction',
      icon: PiggyBank,
      color: 'bg-emerald-100 dark:bg-emerald-900 text-emerald-600 dark:text-emerald-400',
      trend: 'down'
    },
    {
      title: 'Cloud Health Score',
      value: `${totals.healthScore}/100`,
      change: totals.healthScore >= 90 ? 'Excellent health' : 'Room for improvement',
      icon: Activity,
      color: totals.healthScore >= 90 ? 'bg-emerald-100 dark:bg-emerald-900 text-emerald-600 dark:text-emerald-400' : 'bg-amber-100 dark:bg-amber-900 text-amber-600 dark:text-amber-400',
      trend: totals.healthScore >= 90 ? 'up' : 'down'
    },
    {
      title: 'Active Alerts',
      value: totals.activeAlerts.toString(),
      change: totals.activeAlerts > 5 ? 'Requires attention' : 'Under control',
      icon: Bell,
      color: totals.activeAlerts > 5 ? 'bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-400' : 'bg-emerald-100 dark:bg-emerald-900 text-emerald-600 dark:text-emerald-400',
      trend: totals.activeAlerts > 5 ? 'up' : 'down'
    }
  ];

  const quickActions = [
    {
      label: 'Run Full Scan',
      icon: Search,
      variant: 'default' as const,
      action: () => onShowToast('Full scan initiated. This may take a few minutes...', 'info')
    },
    {
      label: 'Download Report (PDF)',
      icon: Download,
      variant: 'outline' as const,
      action: () => onShowToast('Report download started. Check your downloads folder.', 'success')
    },
    {
      label: 'Set Budget',
      icon: Calculator,
      variant: 'outline' as const,
      action: () => {
        const budget = prompt('Set your monthly budget (USD):');
        if (budget) {
          onShowToast(`Monthly budget set to $${parseInt(budget).toLocaleString()}`, 'success');
        }
      }
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {kpiCards.map((card, index) => {
          const Icon = card.icon;
          const TrendIcon = card.trend === 'up' ? TrendingUp : TrendingDown;
          
          return (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">{card.title}</p>
                      <p className="text-2xl font-bold">{card.value}</p>
                      <p className={`text-sm flex items-center ${card.trend === 'up' ? 'text-red-500' : 'text-emerald-500'}`}>
                        <TrendIcon size={14} className="mr-1" />
                        {card.change}
                      </p>
                    </div>
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${card.color}`}>
                      <Icon size={20} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Cost Trend Chart and Savings Simulation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2"
        >
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>30-Day Cost Trend</CardTitle>
                <div className="text-sm text-muted-foreground">
                  Provider: {state.currentProvider === 'all' ? 'All' : state.currentProvider.toUpperCase()}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="date" className="stroke-muted-foreground" />
                    <YAxis 
                      className="stroke-muted-foreground"
                      tickFormatter={(value) => `$${value.toLocaleString()}`}
                    />
                    <Tooltip 
                      formatter={(value: number) => [`$${value.toLocaleString()}`, 'Cost']}
                      labelFormatter={(label) => `Day ${label}`}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="cost" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Savings Simulation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center space-x-2">
                <Switch
                  id="optimizations"
                  checked={state.optimizationsApplied}
                  onCheckedChange={handleOptimizationToggle}
                />
                <Label htmlFor="optimizations" className="text-sm font-medium">
                  Apply suggested optimizations
                </Label>
              </div>
              <p className="text-xs text-muted-foreground">
                Immediately see projected impact
              </p>

              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-sm">Current monthly cost:</span>
                  <span className="font-medium">${totals.totalSpend.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Potential savings:</span>
                  <span className="font-medium text-emerald-600 dark:text-emerald-400">
                    -${totals.projectedSavings.toLocaleString()}
                  </span>
                </div>
                <hr className="border-border" />
                <div className="flex justify-between font-semibold">
                  <span>Optimized cost:</span>
                  <span className="text-emerald-600 dark:text-emerald-400">
                    ${(totals.totalSpend - totals.projectedSavings).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-sm font-medium">Top Opportunities:</h4>
                <div className="space-y-1">
                  <div className="text-xs bg-muted rounded p-2 flex items-center">
                    <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
                    3 idle EC2 instances - $340/mo
                  </div>
                  <div className="text-xs bg-muted rounded p-2 flex items-center">
                    <div className="w-2 h-2 bg-amber-500 rounded-full mr-2"></div>
                    Oversized RDS - $450/mo
                  </div>
                  <div className="text-xs bg-muted rounded p-2 flex items-center">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                    Unused storage - $280/mo
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              {quickActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <Button
                    key={action.label}
                    variant={action.variant}
                    onClick={action.action}
                    className="flex items-center"
                  >
                    <Icon size={16} className="mr-2" />
                    {action.label}
                  </Button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
