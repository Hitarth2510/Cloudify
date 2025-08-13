import { Bar } from 'react-chartjs-2';
import { useQuery } from '@tanstack/react-query';
import ChartContainer, { defaultChartOptions, chartColors } from './ChartContainer';
import { Loader2 } from 'lucide-react';

export default function CostChart() {
  const { data: metrics, isLoading, error } = useQuery({
    queryKey: ['/api/stream/latest-metrics'],
    queryFn: async () => {
      const response = await fetch('/api/stream/latest-metrics');
      if (!response.ok) throw new Error('Failed to fetch metrics');
      return response.json();
    },
    refetchInterval: 10000 // Refresh every 10 seconds
  });

  if (isLoading) {
    return (
      <ChartContainer title="Cost by Instance" height={300}>
        <div className="flex items-center justify-center h-full">
          <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
          <span className="ml-2 text-gray-600 dark:text-gray-400">Loading cost data...</span>
        </div>
      </ChartContainer>
    );
  }

  if (error || !metrics?.data) {
    return (
      <ChartContainer title="Cost by Instance" height={300}>
        <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
          No cost data available
        </div>
      </ChartContainer>
    );
  }

  // Aggregate cost data by instance
  const instanceCosts = new Map<string, { provider: string; totalCost: number }>();
  
  metrics.data.forEach((metric: any) => {
    const key = metric.instance_id;
    if (!instanceCosts.has(key)) {
      instanceCosts.set(key, {
        provider: metric.provider,
        totalCost: 0
      });
    }
    instanceCosts.get(key)!.totalCost += metric.cost_inr;
  });

  // Sort by cost and take top 10
  const sortedInstances = Array.from(instanceCosts.entries())
    .sort(([,a], [,b]) => b.totalCost - a.totalCost)
    .slice(0, 10);

  const getProviderColor = (provider: string) => {
    switch (provider) {
      case 'aws': return chartColors.aws;
      case 'gcp': return chartColors.gcp;
      case 'azure': return chartColors.azure;
      default: return chartColors.primary;
    }
  };

  const chartData = {
    labels: sortedInstances.map(([instanceId]) => 
      instanceId.length > 15 ? instanceId.substring(0, 15) + '...' : instanceId
    ),
    datasets: [
      {
        label: 'Cost (₹)',
        data: sortedInstances.map(([, data]) => Math.round(data.totalCost)),
        backgroundColor: sortedInstances.map(([, data]) => getProviderColor(data.provider) + '80'),
        borderColor: sortedInstances.map(([, data]) => getProviderColor(data.provider)),
        borderWidth: 1,
        borderRadius: 4,
        borderSkipped: false
      }
    ]
  };

  const options = {
    ...defaultChartOptions,
    plugins: {
      ...defaultChartOptions.plugins,
      legend: {
        display: false
      },
      tooltip: {
        ...defaultChartOptions.plugins.tooltip,
        callbacks: {
          title: function(context: any) {
            const instanceId = sortedInstances[context[0].dataIndex][0];
            return instanceId;
          },
          label: function(context: any) {
            const [instanceId, data] = sortedInstances[context.dataIndex];
            return [
              `Cost: ₹${context.parsed.y.toLocaleString()}`,
              `Provider: ${data.provider.toUpperCase()}`
            ];
          }
        }
      }
    },
    scales: {
      ...defaultChartOptions.scales,
      y: {
        ...defaultChartOptions.scales.y,
        beginAtZero: true,
        ticks: {
          ...defaultChartOptions.scales.y.ticks,
          callback: function(value: any) {
            return '₹' + value.toLocaleString();
          }
        }
      },
      x: {
        ...defaultChartOptions.scales.x,
        ticks: {
          ...defaultChartOptions.scales.x.ticks,
          maxRotation: 45,
          minRotation: 45
        }
      }
    }
  };

  return (
    <ChartContainer title="Cost by Instance" height={300}>
      <Bar data={chartData} options={options} />
    </ChartContainer>
  );
}