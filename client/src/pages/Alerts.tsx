import { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, TrendingUp, TrendingDown, Bell, Mail, MessageSquare, Target, Zap } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';

interface AlertsProps {
  onShowToast: (message: string, type: 'success' | 'info' | 'warning' | 'error') => void;
}

export function Alerts({ onShowToast }: AlertsProps) {
  const [showOptimizations, setShowOptimizations] = useState(false);

  // Mock forecast data
  const forecastData = Array.from({ length: 30 }, (_, i) => ({
    day: i + 1,
    current: 12847 + (i * 45) + (Math.random() * 200 - 100),
    optimized: 10506 + (i * 35) + (Math.random() * 150 - 75),
  }));

  const budgetUsed = 82;
  const monthlyBudget = 15000;
  const currentSpend = 12300;
  const remaining = monthlyBudget - currentSpend;

  const projectedEnd = showOptimizations ? 14100 : 18450;

  const handleOptimizationsToggle = (checked: boolean) => {
    setShowOptimizations(checked);
    onShowToast(
      checked 
        ? 'Showing forecast with optimizations' 
        : 'Showing current trend forecast', 
      'info'
    );
  };

  const notificationSettings = [
    {
      title: 'Slack Notifications',
      description: 'Send alerts to #cloudify-alerts channel',
      enabled: true,
      icon: MessageSquare,
    },
    {
      title: 'Email Reports',
      description: 'Weekly cost optimization summary',
      enabled: true,
      icon: Mail,
    },
    {
      title: 'Budget Alerts',
      description: 'Alert when 80% of budget is reached',
      enabled: true,
      icon: Bell,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2 flex items-center">
          <Target className="mr-3 text-primary" />
          Budget Forecasts
        </h1>
        <p className="text-muted-foreground">Real-time budget tracking and spending projections</p>
      </div>

      {/* Enhanced Budget Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <Card className="hover:shadow-lg transition-shadow duration-200">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center text-lg">
                <Target className="mr-2 text-blue-500" size={20} />
                Monthly Budget
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-2xl font-bold">${currentSpend.toLocaleString()}</span>
                  <span className="text-sm text-muted-foreground">of ${monthlyBudget.toLocaleString()}</span>
                </div>
                <Progress value={budgetUsed} className="h-3" />
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Used: {budgetUsed}%</span>
                  <span className="font-medium">${remaining.toLocaleString()} remaining</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <Card className={`hover:shadow-lg transition-shadow duration-200 ${projectedEnd > monthlyBudget ? 'ring-2 ring-red-200 dark:ring-red-800' : ''}`}>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center text-lg">
                <TrendingUp className={`mr-2 ${projectedEnd > monthlyBudget ? 'text-red-500' : 'text-emerald-500'}`} size={20} />
                Projected End-of-Month
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-baseline">
                  <span className={`text-2xl font-bold ${projectedEnd > monthlyBudget ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                    ${projectedEnd.toLocaleString()}
                  </span>
                  {projectedEnd > monthlyBudget && (
                    <span className="ml-2 text-sm text-red-500">
                      +${(projectedEnd - monthlyBudget).toLocaleString()} over
                    </span>
                  )}
                </div>
                {projectedEnd > monthlyBudget ? (
                  <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
                    <div className="flex items-start">
                      <AlertTriangle className="text-red-500 mr-2 mt-0.5" size={16} />
                      <div className="text-xs text-red-600 dark:text-red-300">
                        Budget exceeded by {Math.round(((projectedEnd - monthlyBudget) / monthlyBudget) * 100)}%
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-sm text-emerald-600 dark:text-emerald-400">
                    ${(monthlyBudget - projectedEnd).toLocaleString()} under budget
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
        >
          <Card className="hover:shadow-lg transition-shadow duration-200">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center text-lg">
                <Zap className="mr-2 text-amber-500" size={20} />
                Optimization Impact
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="optimizations-forecast"
                    checked={showOptimizations}
                    onCheckedChange={handleOptimizationsToggle}
                  />
                  <Label htmlFor="optimizations-forecast" className="text-sm font-medium">
                    Show with optimizations
                  </Label>
                </div>
                {showOptimizations ? (
                  <div className="text-emerald-600 dark:text-emerald-400">
                    <div className="text-2xl font-bold">
                      ${(18450 - 14100).toLocaleString()}
                    </div>
                    <div className="text-sm">Potential monthly savings</div>
                  </div>
                ) : (
                  <div className="text-muted-foreground">
                    <div className="text-sm">Enable to see impact</div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Forecast Widget */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.3 }}
        className="mb-8"
      >
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>30-Day Forecast</CardTitle>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="showOptimizations"
                    checked={showOptimizations}
                    onCheckedChange={handleOptimizationsToggle}
                  />
                  <Label htmlFor="showOptimizations">With optimizations</Label>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[350px] mb-6">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={forecastData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="currentGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0.1}/>
                    </linearGradient>
                    <linearGradient id="optimizedGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.1}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted/50" />
                  <XAxis 
                    dataKey="day" 
                    className="stroke-muted-foreground text-xs"
                    tickFormatter={(value) => `Day ${value}`}
                  />
                  <YAxis 
                    className="stroke-muted-foreground text-xs"
                    tickFormatter={(value) => `$${(value/1000).toFixed(0)}k`}
                  />
                  <Tooltip 
                    formatter={(value: number, name: string) => [
                      `$${value.toLocaleString()}`, 
                      name === 'current' ? 'Current Trajectory' : 'With Optimizations'
                    ]}
                    labelFormatter={(label) => `Day ${label}`}
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--background))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                  />
                  <Area
                    type="monotone" 
                    dataKey="current" 
                    stroke="#ef4444"
                    strokeWidth={3}
                    fill="url(#currentGradient)"
                    name="current"
                  />
                  <Area
                    type="monotone" 
                    dataKey="optimized" 
                    stroke="#10b981"
                    strokeWidth={3}
                    fill="url(#optimizedGradient)"
                    name="optimized"
                    fillOpacity={showOptimizations ? 1 : 0}
                    strokeOpacity={showOptimizations ? 1 : 0.3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Projected (current trend)</p>
                <div className="flex items-center justify-center">
                  <TrendingUp className="h-4 w-4 text-red-600 dark:text-red-400 mr-1" />
                  <p className="text-xl font-bold text-red-600 dark:text-red-400">
                    ${projectedEnd.toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">With optimizations</p>
                <div className="flex items-center justify-center">
                  <TrendingDown className="h-4 w-4 text-emerald-600 dark:text-emerald-400 mr-1" />
                  <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                    $14,100
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Notification Center */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.3 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>Notification Settings</CardTitle>
            <CardDescription>
              Configure how you want to receive alerts and updates
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {notificationSettings.map((setting, index) => {
                const Icon = setting.icon;
                return (
                  <div key={setting.title} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Icon className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <h4 className="font-medium">{setting.title}</h4>
                        <p className="text-sm text-muted-foreground">{setting.description}</p>
                      </div>
                    </div>
                    <Switch defaultChecked={setting.enabled} />
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
