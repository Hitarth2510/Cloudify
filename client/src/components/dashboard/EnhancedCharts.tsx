import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface MetricsData {
  timestamp: number;
  cpu: number;
  memory: number;
  networkIn: number;
  networkOut: number;
  costINR: number;
  provider: string;
}

interface ChartData {
  time: string;
  cpu: number;
  memory: number;
  networkIn: number;
  networkOut: number;
  cost: number;
  provider: string;
}

interface CostByInstance {
  instanceId: string;
  provider: string;
  cost: number;
}

interface CostByProvider {
  provider: string;
  cost: number;
  color: string;
}

interface EnhancedChartsProps {
  data: MetricsData[];
  isStreaming: boolean;
}

const PROVIDER_COLORS = {
  aws: '#FF9900',
  gcp: '#4285F4', 
  azure: '#0078D4'
};

export function EnhancedCharts({ data, isStreaming }: EnhancedChartsProps) {
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [costByInstance, setCostByInstance] = useState<CostByInstance[]>([]);
  const [costByProvider, setCostByProvider] = useState<CostByProvider[]>([]);

  useEffect(() => {
    if (!data.length) return;

    // Keep only last 60 points for real-time display
    const recentData = data.slice(-60);
    
    // Transform data for charts
    const transformedData = recentData.map(point => ({
      time: new Date(point.timestamp).toLocaleTimeString('en-IN', { 
        timeZone: 'Asia/Kolkata',
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      }),
      cpu: Math.round(point.cpu * 10) / 10,
      memory: Math.round(point.memory * 10) / 10,
      networkIn: Math.round(point.networkIn * 100) / 100,
      networkOut: Math.round(point.networkOut * 100) / 100,
      cost: Math.round(point.costINR),
      provider: point.provider
    }));

    setChartData(transformedData);

    // Aggregate cost by instance (simulated)
    const instanceCosts: { [key: string]: { cost: number; provider: string } } = {};
    recentData.forEach(point => {
      const instanceId = `${point.provider}-${Math.floor(point.timestamp / 60000) % 10}`;
      if (!instanceCosts[instanceId]) {
        instanceCosts[instanceId] = { cost: 0, provider: point.provider };
      }
      instanceCosts[instanceId].cost += point.costINR;
    });

    const topInstances = Object.entries(instanceCosts)
      .map(([id, data]) => ({
        instanceId: id,
        provider: data.provider,
        cost: Math.round(data.cost)
      }))
      .sort((a, b) => b.cost - a.cost)
      .slice(0, 8);

    setCostByInstance(topInstances);

    // Aggregate cost by provider
    const providerCosts: { [key: string]: number } = {};
    recentData.forEach(point => {
      if (!providerCosts[point.provider]) {
        providerCosts[point.provider] = 0;
      }
      providerCosts[point.provider] += point.costINR;
    });

    const providerData = Object.entries(providerCosts).map(([provider, cost]) => ({
      provider: provider.toUpperCase(),
      cost: Math.round(cost),
      color: PROVIDER_COLORS[provider as keyof typeof PROVIDER_COLORS] || '#8884d8'
    }));

    setCostByProvider(providerData);

  }, [data]);

  const formatCurrency = (value: number) => `₹${value.toLocaleString('en-IN')}`;
  const formatPercentage = (value: number) => `${value}%`;
  const formatBytes = (value: number) => `${value} MB/s`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* CPU & Memory Performance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Performance Metrics
            <Badge variant={isStreaming ? "default" : "secondary"}>
              {isStreaming ? "Live" : "Static"}
            </Badge>
          </CardTitle>
          <CardDescription>
            CPU and Memory utilization over time • IST (UTC+5:30)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis 
                dataKey="time" 
                tick={{ fontSize: 12 }}
                interval="preserveStartEnd"
              />
              <YAxis 
                domain={[0, 100]}
                tick={{ fontSize: 12 }}
                label={{ value: '%', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip 
                formatter={(value: number, name: string) => [
                  formatPercentage(value),
                  name === 'cpu' ? 'CPU Usage' : 'Memory Usage'
                ]}
                labelFormatter={(label) => `Time: ${label}`}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="cpu" 
                stroke="#8884d8" 
                strokeWidth={2}
                name="CPU Usage"
                dot={false}
              />
              <Line 
                type="monotone" 
                dataKey="memory" 
                stroke="#82ca9d" 
                strokeWidth={2}
                name="Memory Usage"
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Network Traffic */}
      <Card>
        <CardHeader>
          <CardTitle>Network Traffic</CardTitle>
          <CardDescription>
            Inbound and outbound data transfer • Live every 5s
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis 
                dataKey="time" 
                tick={{ fontSize: 12 }}
                interval="preserveStartEnd"
              />
              <YAxis 
                tick={{ fontSize: 12 }}
                label={{ value: 'MB/s', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip 
                formatter={(value: number, name: string) => [
                  formatBytes(value),
                  name === 'networkIn' ? 'Network In' : 'Network Out'
                ]}
                labelFormatter={(label) => `Time: ${label}`}
              />
              <Legend />
              <Area 
                type="monotone" 
                dataKey="networkIn" 
                stackId="1"
                stroke="#8884d8" 
                fill="#8884d8"
                fillOpacity={0.6}
                name="Network In"
              />
              <Area 
                type="monotone" 
                dataKey="networkOut" 
                stackId="1"
                stroke="#82ca9d" 
                fill="#82ca9d"
                fillOpacity={0.6}
                name="Network Out"
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Cost by Instance */}
      <Card>
        <CardHeader>
          <CardTitle>Cost by Instance</CardTitle>
          <CardDescription>
            Current period costs in Indian Rupees (₹)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={costByInstance} layout="horizontal">
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis 
                type="number"
                tick={{ fontSize: 12 }}
                label={{ value: '₹', position: 'insideBottomRight' }}
              />
              <YAxis 
                type="category"
                dataKey="instanceId"
                tick={{ fontSize: 10 }}
                width={80}
              />
              <Tooltip 
                formatter={(value: number) => [formatCurrency(value), 'Cost']}
                labelFormatter={(label) => `Instance: ${label}`}
              />
              <Bar 
                dataKey="cost" 
                fill="#8884d8"
                radius={[0, 4, 4, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Cost Share by Provider */}
      <Card>
        <CardHeader>
          <CardTitle>Cost Distribution</CardTitle>
          <CardDescription>
            Cost breakdown by cloud provider
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={costByProvider}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="cost"
              >
                {costByProvider.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value: number) => [formatCurrency(value), 'Cost']}
              />
              <Legend 
                verticalAlign="bottom" 
                height={36}
                formatter={(value, entry) => (
                  <span style={{ color: entry.color }}>
                    {value} • {formatCurrency((entry.payload as any)?.cost || 0)}
                  </span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}