import { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, TrendingUp, TrendingDown, Bell, Mail, MessageSquare } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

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
        <h1 className="text-2xl font-bold mb-4">Alerts & Forecast</h1>
      </div>

      {/* Budget Alert */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="mb-8"
      >
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Budget Alert</CardTitle>
              <div className="flex items-center space-x-2">
                <AlertTriangle className="h-5 w-5 text-red-500" />
                <span className="px-2 py-1 bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 text-sm font-medium rounded">
                  {budgetUsed}% Used
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              You've used {budgetUsed}% of your ${monthlyBudget.toLocaleString()} monthly budget
            </p>
            <Progress value={budgetUsed} className="mb-4" />
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>${currentSpend.toLocaleString()} used</span>
              <span>${remaining.toLocaleString()} remaining</span>
            </div>
          </CardContent>
        </Card>
      </motion.div>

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
            <div className="h-[300px] mb-6">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={forecastData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="day" className="stroke-muted-foreground" />
                  <YAxis 
                    className="stroke-muted-foreground"
                    tickFormatter={(value) => `$${value.toLocaleString()}`}
                  />
                  <Tooltip 
                    formatter={(value: number, name: string) => [
                      `$${value.toLocaleString()}`, 
                      name === 'current' ? 'Current Trend' : 'With Optimizations'
                    ]}
                    labelFormatter={(label) => `Day ${label}`}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="current" 
                    stroke="#ef4444" 
                    strokeWidth={2}
                    dot={false}
                    name="current"
                  />
                  {showOptimizations && (
                    <Line 
                      type="monotone" 
                      dataKey="optimized" 
                      stroke="#10b981" 
                      strokeWidth={2}
                      dot={false}
                      name="optimized"
                    />
                  )}
                </LineChart>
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
