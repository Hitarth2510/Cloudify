import { motion } from 'framer-motion';
import { DollarSign, PiggyBank, Activity, Bell, Search, Download, Calculator, TrendingUp, TrendingDown } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';
import { useAppContext } from '@/contexts/AppContext';
import { mockCostHistory, mockCloudResources, calculateTotals } from '@/lib/mockData';
import { CircularHealthScore } from '@/components/CircularHealthScore';
import { ScenarioButtons } from '@/components/ScenarioButtons';
import { KPICardSkeleton, ChartSkeleton } from '@/components/LoadingSkeletons';
import { MultiCloudToggle } from '@/components/MultiCloudToggle';
import { RealTimeRefreshButton } from '@/components/RealTimeRefreshButton';
import { AISuggestionsPanel } from '@/components/AISuggestionsPanel';
import { SavingsForecastChart } from '@/components/SavingsForecastChart';
import { SecureActionModal } from '@/components/SecureActionModal';
import MetricsChart from '@/components/MetricsChart';
import InstancesTable from '@/components/InstancesTable';
import ScenarioSelector from '@/components/ScenarioSelector';
import { DatabaseSetup } from '@/components/DatabaseSetup';
import useMetricsStream from '@/hooks/useMetricsStream';
import { useSupabaseStream } from '@/hooks/useSupabaseStream';
import { useState, useEffect } from 'react';

interface DashboardProps {
  onShowToast: (message: string, type: 'success' | 'info' | 'warning' | 'error') => void;
}

export function Dashboard({ onShowToast }: DashboardProps) {
  const { state, dispatch, triggerScenario } = useAppContext();
  const [isLoading, setIsLoading] = useState(true);
  const [animatedTotals, setAnimatedTotals] = useState(calculateTotals(mockCloudResources, false));
  const [showAIPanel, setShowAIPanel] = useState(true);
  const [appliedSavings, setAppliedSavings] = useState(0);
  const [secureActionModal, setSecureActionModal] = useState<{
    isOpen: boolean;
    action: string;
    resourceName: string;
    resourceType: string;
  }>({ isOpen: false, action: '', resourceName: '', resourceType: '' });

  // State for stream source selection
  const [streamSource, setStreamSource] = useState<'mock' | 'supabase'>('mock');
  const [databaseStatus, setDatabaseStatus] = useState<any>(null);
  
  // Mock metrics streaming hook
  const mockStream = useMetricsStream({ scenario: 'steady' });
  
  // Supabase metrics streaming hook  
  const supabaseStream = useSupabaseStream();
  
  // Normalize data structures between mock and supabase streams
  const normalizedStream = streamSource === 'supabase' && databaseStatus?.connected ? {
    // Convert Supabase format to mock format
    points: supabaseStream.points.map(p => ({
      ts: p.timestamp,
      cpu: p.cpu,
      mem: p.memory,
      cost: p.cost,
      netIn: 0, // Not used in current chart
      netOut: 0, // Not used in current chart
      provider: p.provider
    })),
    instances: supabaseStream.instances.map(i => ({
      id: i.id,
      provider: i.provider,
      type: 'unknown', // Not available in Supabase format
      region: 'us-east-1', // Default region
      cpu: i.cpu,
      memory: i.memory,
      vcpu: 2, // Default value
      memGb: 8, // Default value
      hourlyUsd: i.cost,
      state: i.state,
      network: i.network
    })),
    isConnected: supabaseStream.isConnected,
    isReconnecting: supabaseStream.isReconnecting,
    streamError: supabaseStream.streamError
  } : {
    points: mockStream.points,
    instances: mockStream.instances,
    isConnected: mockStream.isConnected,
    isReconnecting: mockStream.isReconnecting,
    streamError: mockStream.streamError || mockStream.error
  };

  const { points, instances, isConnected, isReconnecting, streamError } = normalizedStream;
  
  // setScenario function for the mock stream (only available in mock mode)
  const setScenario = streamSource === 'mock' ? mockStream.setScenario : () => {};
  
  const totals = calculateTotals(mockCloudResources, state.optimizationsApplied);
  
  // Simulate loading and animate totals on changes
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);
  
  useEffect(() => {
    const timer = setTimeout(() => setAnimatedTotals(totals), 200);
    return () => clearTimeout(timer);
  }, [state.optimizationsApplied, state.lastScenario]);
  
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

  const handleProviderChange = (provider: string) => {
    dispatch({ type: 'SET_CURRENT_PROVIDER', payload: provider });
    onShowToast(`Switched to ${provider === 'all' ? 'All Clouds' : provider.toUpperCase()} view`, 'info');
  };

  const handleRefresh = () => {
    onShowToast('Data refreshed successfully', 'success');
  };

  const handleApplySuggestion = (amount: number) => {
    setAppliedSavings(prev => prev + amount);
    onShowToast(`Applied optimization: ₹${amount.toLocaleString()}/month savings`, 'success');
  };

  const handleSecureAction = (action: string, resourceName: string, resourceType: string) => {
    setSecureActionModal({
      isOpen: true,
      action,
      resourceName,
      resourceType
    });
  };

  const handleSecureActionConfirm = () => {
    const { action, resourceName } = secureActionModal;
    onShowToast(`${action} action completed for ${resourceName}`, 'success');
    setSecureActionModal({ isOpen: false, action: '', resourceName: '', resourceType: '' });
  };

  // Provider spend data for pie chart
  const providerSpendData = [
    { name: 'AWS', value: 8200, color: '#FF9900' },
    { name: 'GCP', value: 3100, color: '#4285F4' },
    { name: 'Azure', value: 1700, color: '#0078D4' }
  ];

  // Last 7 days spend data for bar chart
  const last7DaysData = mockCostHistory.slice(-7).map((entry, index) => ({
    day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][index],
    spend: entry.totalCost / 30 // Convert monthly to daily
  }));

  const kpiCards = [
    {
      title: 'Total Monthly Spend',
      value: `$${animatedTotals.totalSpend.toLocaleString()}`,
      change: '+23% vs last month',
      icon: DollarSign,
      color: 'bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400',
      trend: 'up'
    },
    {
      title: 'Projected Savings (if applied)',
      value: `$${animatedTotals.projectedSavings.toLocaleString()}`,
      change: '18% potential reduction',
      icon: PiggyBank,
      color: 'bg-emerald-100 dark:bg-emerald-900 text-emerald-600 dark:text-emerald-400',
      trend: 'down'
    },
    {
      title: 'Active Alerts',
      value: animatedTotals.activeAlerts.toString(),
      change: animatedTotals.activeAlerts > 5 ? 'Requires attention' : 'Under control',
      icon: Bell,
      color: animatedTotals.activeAlerts > 5 ? 'bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-400' : 'bg-emerald-100 dark:bg-emerald-900 text-emerald-600 dark:text-emerald-400',
      trend: animatedTotals.activeAlerts > 5 ? 'up' : 'down'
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
      {/* Demo Scenario Buttons */}
      <ScenarioButtons onShowToast={onShowToast} onTriggerScenario={triggerScenario} />
      
      {/* New Dashboard Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <MultiCloudToggle 
          currentProvider={state.currentProvider}
          onProviderChange={handleProviderChange}
        />
        <div className="flex items-center space-x-4">
          <RealTimeRefreshButton 
            onRefresh={handleRefresh}
            currentProvider={state.currentProvider}
          />
          <Button
            variant="outline"
            onClick={() => setShowAIPanel(!showAIPanel)}
            className="flex items-center space-x-2"
          >
            🤖 AI Panel {showAIPanel ? 'Hide' : 'Show'}
          </Button>
        </div>
      </div>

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
              {isLoading ? (
                <KPICardSkeleton />
              ) : (
                <Card className="hover:shadow-lg transition-shadow duration-200">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">{card.title}</p>
                        <motion.p 
                          className="text-3xl font-bold my-2"
                          animate={{ scale: [1, 1.05, 1] }}
                          transition={{ duration: 0.3 }}
                        >
                          {card.value}
                        </motion.p>
                        <p className={`text-sm flex items-center ${card.trend === 'up' ? 'text-red-500' : 'text-emerald-500'}`}>
                          <TrendIcon size={14} className="mr-1" />
                          {card.change}
                        </p>
                      </div>
                      <div className={`w-16 h-16 rounded-xl flex items-center justify-center ${card.color} shadow-sm`}>
                        <Icon size={24} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </motion.div>
          );
        })}
        
        {/* Cloud Health Score Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          {isLoading ? (
            <KPICardSkeleton />
          ) : (
            <Card className="hover:shadow-lg transition-shadow duration-200">
              <CardContent className="p-6 flex flex-col items-center">
                <p className="text-sm font-medium text-muted-foreground mb-4">Cloud Health Score</p>
                <CircularHealthScore score={animatedTotals.healthScore} size={100} />
              </CardContent>
            </Card>
          )}
        </motion.div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 mb-8">
        {/* Cost Trend Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2"
        >
          {isLoading ? (
            <ChartSkeleton height={300} />
          ) : (
            <Card className="hover:shadow-lg transition-shadow duration-200">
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
                        strokeWidth={3}
                        dot={false}
                        strokeLinecap="round"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          )}
        </motion.div>

        {/* Provider Spend Pie Chart */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
        >
          {isLoading ? (
            <ChartSkeleton height={200} />
          ) : (
            <Card className="hover:shadow-lg transition-shadow duration-200">
              <CardHeader>
                <CardTitle className="text-lg">Provider Spend</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={providerSpendData}
                        cx="50%"
                        cy="50%"
                        outerRadius={60}
                        dataKey="value"
                        startAngle={90}
                        endAngle={450}
                      >
                        {providerSpendData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value: number) => `$${value.toLocaleString()}`} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-2">
                  {providerSpendData.map((item) => (
                    <div key={item.name} className="flex items-center justify-between text-sm">
                      <div className="flex items-center">
                        <div 
                          className="w-3 h-3 rounded-full mr-2" 
                          style={{ backgroundColor: item.color }}
                        ></div>
                        <span>{item.name}</span>
                      </div>
                      <span className="font-medium">${item.value.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </motion.div>

        {/* Last 7 Days Bar Chart */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
        >
          {isLoading ? (
            <ChartSkeleton height={200} />
          ) : (
            <Card className="hover:shadow-lg transition-shadow duration-200">
              <CardHeader>
                <CardTitle className="text-lg">Last 7 Days</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={last7DaysData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="day" className="stroke-muted-foreground" />
                      <YAxis 
                        className="stroke-muted-foreground"
                        tickFormatter={(value) => `$${Math.round(value)}`}
                      />
                      <Tooltip 
                        formatter={(value: number) => [`$${Math.round(value)}`, 'Daily Spend']}
                      />
                      <Bar 
                        dataKey="spend" 
                        fill="hsl(var(--primary))" 
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          )}
        </motion.div>
      </div>

      {/* Savings Simulation Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <div className="lg:col-span-1"></div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.7 }}
        >
          {isLoading ? (
            <ChartSkeleton height={400} />
          ) : (
            <Card className="hover:shadow-lg transition-shadow duration-200">
              <CardHeader>
                <CardTitle>💡 Savings Simulation</CardTitle>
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
                    <motion.span 
                      className="font-medium"
                      animate={{ scale: [1, 1.02, 1] }}
                      transition={{ duration: 0.3 }}
                    >
                      ${animatedTotals.totalSpend.toLocaleString()}
                    </motion.span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Potential savings:</span>
                    <motion.span 
                      className="font-medium text-emerald-600 dark:text-emerald-400"
                      animate={{ scale: [1, 1.05, 1] }}
                      transition={{ duration: 0.3 }}
                    >
                      -${animatedTotals.projectedSavings.toLocaleString()}
                    </motion.span>
                  </div>
                  <hr className="border-border" />
                  <div className="flex justify-between font-semibold">
                    <span>Optimized cost:</span>
                    <motion.span 
                      className="text-emerald-600 dark:text-emerald-400"
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 0.4 }}
                    >
                      ${(animatedTotals.totalSpend - animatedTotals.projectedSavings).toLocaleString()}
                    </motion.span>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-sm font-medium">🎯 Top Opportunities:</h4>
                  <div className="space-y-2">
                    <motion.div 
                      className="text-xs bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3 flex items-center"
                      whileHover={{ scale: 1.02 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="w-3 h-3 bg-red-500 rounded-full mr-3"></div>
                      <div className="flex-1">
                        <div className="font-medium text-red-700 dark:text-red-400">3 idle EC2 instances</div>
                        <div className="text-red-600 dark:text-red-300">Save $340/month</div>
                      </div>
                    </motion.div>
                    <motion.div 
                      className="text-xs bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3 flex items-center"
                      whileHover={{ scale: 1.02 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="w-3 h-3 bg-amber-500 rounded-full mr-3"></div>
                      <div className="flex-1">
                        <div className="font-medium text-amber-700 dark:text-amber-400">Oversized RDS</div>
                        <div className="text-amber-600 dark:text-amber-300">Save $450/month</div>
                      </div>
                    </motion.div>
                    <motion.div 
                      className="text-xs bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 flex items-center"
                      whileHover={{ scale: 1.02 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="w-3 h-3 bg-blue-500 rounded-full mr-3"></div>
                      <div className="flex-1">
                        <div className="font-medium text-blue-700 dark:text-blue-400">Unused storage</div>
                        <div className="text-blue-600 dark:text-blue-300">Save $280/month</div>
                      </div>
                    </motion.div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </motion.div>
      </div>

      {/* Database Setup Section */}
      <DatabaseSetup onStatusChange={(status) => {
        setDatabaseStatus(status);
        if (status.connected && !status.needsSeeding) {
          setStreamSource('supabase');
        }
      }} />

      {/* Stream Source Selection */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Label htmlFor="stream-source">Data Source:</Label>
              <Switch
                id="stream-source"
                checked={streamSource === 'supabase'}
                onCheckedChange={(checked) => setStreamSource(checked ? 'supabase' : 'mock')}
                disabled={!databaseStatus?.connected || databaseStatus?.needsSeeding}
              />
              <span className="text-sm text-muted-foreground">
                {streamSource === 'supabase' ? 'Real Database' : 'Mock Data'}
              </span>
            </div>
            <div className="text-sm text-muted-foreground">
              {isConnected ? '🟢 Connected' : '🔴 Disconnected'}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Real-time Metrics Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="mb-8"
      >
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6">
          {/* Scenario Selector (only for mock data) */}
          {streamSource === 'mock' && (
            <ScenarioSelector
              currentScenario="steady"
              onScenarioChange={setScenario}
              isConnected={isConnected}
            />
          )}
          
          {/* Data Source Info for Supabase */}
          {streamSource === 'supabase' && (
            <Card>
              <CardContent className="p-4">
                <div className="text-sm">
                  <div className="font-medium mb-1">Live Database Stream</div>
                  <div className="text-muted-foreground">
                    Streaming real metrics from Supabase
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
          
          {/* Real-time Metrics Chart */}
          <div className={streamSource === 'mock' ? "lg:col-span-3" : "lg:col-span-4"}>
            <MetricsChart points={points} />
          </div>
        </div>
        
        {/* Live Instances Table */}
        <InstancesTable instances={instances} />
        
        {/* Stream Status */}
        {streamError && (
          <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-sm text-red-700 dark:text-red-400">
              Stream Error: {streamError}
            </p>
          </div>
        )}
        
        {isReconnecting && (
          <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
            <p className="text-sm text-yellow-700 dark:text-yellow-400">
              Reconnecting to metrics stream...
            </p>
          </div>
        )}
      </motion.div>

      {/* Enhanced Dashboard Components Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* AI Suggestions Panel */}
        {showAIPanel && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="lg:col-span-1"
          >
            <AISuggestionsPanel 
              onShowToast={onShowToast}
              onUpdateSavings={handleApplySuggestion}
              currentProvider={state.currentProvider}
            />
          </motion.div>
        )}
        
        {/* Savings Forecast Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className={showAIPanel ? "lg:col-span-2" : "lg:col-span-3"}
        >
          <SavingsForecastChart appliedSavings={appliedSavings} />
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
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
      
      {/* Secure Action Modal */}
      <SecureActionModal
        isOpen={secureActionModal.isOpen}
        onClose={() => setSecureActionModal({ isOpen: false, action: '', resourceName: '', resourceType: '' })}
        action={secureActionModal.action}
        resourceName={secureActionModal.resourceName}
        resourceType={secureActionModal.resourceType}
        onConfirm={handleSecureActionConfirm}
      />
    </div>
  );
}
