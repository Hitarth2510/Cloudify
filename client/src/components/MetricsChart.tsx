import { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { MetricPoint } from '@shared/schema';

interface MetricsChartProps {
  points: MetricPoint[];
  className?: string;
}

const MetricsChart = ({ points, className = "" }: MetricsChartProps) => {
  const chartData = useMemo(() => {
    return points.map((point) => ({
      time: new Date(point.ts).toLocaleTimeString('en-US', { 
        hour12: false, 
        hour: '2-digit', 
        minute: '2-digit',
        second: '2-digit'
      }),
      timestamp: point.ts,
      CPU: Math.round(point.cpu * 10) / 10,
      Memory: Math.round(point.mem * 10) / 10,
      'Cost (₹/hr)': Math.round(point.costUsd * 100) / 100,
      'Network In (MB)': Math.round(point.netIn * 10) / 10,
      'Network Out (MB)': Math.round(point.netOut * 10) / 10,
      Instances: point.instances,
    }));
  }, [points]);

  const formatTooltipLabel = (label: string, payload: any[]) => {
    if (payload && payload.length > 0) {
      const timestamp = payload[0]?.payload?.timestamp;
      if (timestamp) {
        return new Date(timestamp).toLocaleString('en-US', {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        });
      }
    }
    return label;
  };

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg border shadow-sm p-6 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          Real-time Metrics
        </h3>
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-gray-500 dark:text-gray-400">Live</span>
        </div>
      </div>
      
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
            <XAxis 
              dataKey="time" 
              tick={{ fontSize: 12 }}
              className="text-gray-600 dark:text-gray-300"
            />
            <YAxis 
              tick={{ fontSize: 12 }}
              className="text-gray-600 dark:text-gray-300"
            />
            <Tooltip 
              labelFormatter={formatTooltipLabel}
              contentStyle={{
                backgroundColor: 'var(--background)',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
              }}
              labelStyle={{ color: 'var(--foreground)' }}
            />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="CPU" 
              stroke="#3b82f6" 
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, stroke: '#3b82f6', strokeWidth: 2, fill: 'white' }}
            />
            <Line 
              type="monotone" 
              dataKey="Memory" 
              stroke="#10b981" 
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, stroke: '#10b981', strokeWidth: 2, fill: 'white' }}
            />
            <Line 
              type="monotone" 
              dataKey="Cost ($/hr)" 
              stroke="#f59e0b" 
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, stroke: '#f59e0b', strokeWidth: 2, fill: 'white' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      
      <div className="mt-4 text-xs text-gray-500 dark:text-gray-400">
        Last updated: {points.length > 0 ? new Date(points[points.length - 1].ts).toLocaleTimeString() : 'Never'}
      </div>
    </div>
  );
};

export default MetricsChart;