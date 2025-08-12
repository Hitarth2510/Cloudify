import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { TrendingUp, Target } from 'lucide-react';

interface SavingsForecastChartProps {
  appliedSavings: number;
}

export function SavingsForecastChart({ appliedSavings }: SavingsForecastChartProps) {
  // Generate 6-month forecast data
  const generateForecastData = () => {
    const months = ['Month 1', 'Month 2', 'Month 3', 'Month 4', 'Month 5', 'Month 6'];
    return months.map((month, index) => ({
      month,
      cumulativeSavings: appliedSavings * (index + 1),
      monthlySavings: appliedSavings,
      // Add some variance for realism
      projectedSavings: appliedSavings * (index + 1) * (0.95 + Math.random() * 0.1)
    }));
  };

  const forecastData = generateForecastData();
  const totalProjectedSavings = appliedSavings * 6;

  return (
    <Card className="hover:shadow-lg transition-shadow duration-200">
      <CardHeader>
        <CardTitle className="flex items-center text-xl">
          <TrendingUp className="mr-2 text-green-500" size={24} />
          📈 6-Month Savings Forecast
        </CardTitle>
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Projected cumulative savings if optimizations are applied
          </p>
          <div className="text-right">
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              ₹{totalProjectedSavings.toLocaleString()}
            </div>
            <div className="text-xs text-muted-foreground">Total 6-month savings</div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {appliedSavings > 0 ? (
          <>
            <div className="h-[300px] mb-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={forecastData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="savingsGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.1}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted/50" />
                  <XAxis 
                    dataKey="month" 
                    className="stroke-muted-foreground text-xs"
                  />
                  <YAxis 
                    className="stroke-muted-foreground text-xs"
                    tickFormatter={(value) => `₹${(value/1000).toFixed(0)}k`}
                  />
                  <Tooltip 
                    formatter={(value: number) => [`₹${value.toLocaleString()}`, 'Cumulative Savings']}
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--background))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                  />
                  <Area
                    type="monotone" 
                    dataKey="cumulativeSavings" 
                    stroke="#10b981"
                    strokeWidth={3}
                    fill="url(#savingsGradient)"
                    strokeLinecap="round"
                  />
                  <Line
                    type="monotone"
                    dataKey="projectedSavings"
                    stroke="#059669"
                    strokeWidth={2}
                    strokeDasharray="5,5"
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <div className="text-lg font-bold text-green-600 dark:text-green-400">
                  ₹{appliedSavings.toLocaleString()}
                </div>
                <div className="text-xs text-muted-foreground">Monthly Savings</div>
              </div>
              <div className="p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
                <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                  ₹{(appliedSavings * 3).toLocaleString()}
                </div>
                <div className="text-xs text-muted-foreground">Quarterly Savings</div>
              </div>
              <div className="p-3 bg-teal-50 dark:bg-teal-900/20 rounded-lg">
                <div className="text-lg font-bold text-teal-600 dark:text-teal-400">
                  ₹{(appliedSavings * 12).toLocaleString()}
                </div>
                <div className="text-xs text-muted-foreground">Annual Savings</div>
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <Target size={48} className="mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium mb-2">No Optimizations Applied Yet</p>
            <p className="text-sm">Apply AI suggestions to see your savings forecast</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}