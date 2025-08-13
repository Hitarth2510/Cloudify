import { Line } from 'react-chartjs-2';
import { useQuery } from '@tanstack/react-query';
import ChartContainer, { defaultChartOptions, chartColors } from './ChartContainer';
import { Loader2 } from 'lucide-react';

interface MetricPoint {
  timestamp: string;
  cpu: number;
  memory: number;
}

export default function PerformanceChart() {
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
      <ChartContainer title="CPU & Memory Usage" height={300}>
        <div className="flex items-center justify-center h-full">
          <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
          <span className="ml-2 text-gray-600 dark:text-gray-400">Loading performance data...</span>
        </div>
      </ChartContainer>
    );
  }

  if (error || !metrics?.data) {
    return (
      <ChartContainer title="CPU & Memory Usage" height={300}>
        <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
          No performance data available
        </div>
      </ChartContainer>
    );
  }

  // Process metrics data for the chart
  const processedData = metrics.data
    .slice(-50) // Show last 50 data points
    .map((metric: any) => ({
      timestamp: new Date(metric.timestamp).toLocaleTimeString('en-US', { 
        hour12: false, 
        hour: '2-digit', 
        minute: '2-digit' 
      }),
      cpu: metric.cpu,
      memory: metric.memory
    }));

  const chartData = {
    labels: processedData.map((point: MetricPoint) => point.timestamp),
    datasets: [
      {
        label: 'CPU Usage (%)',
        data: processedData.map((point: MetricPoint) => point.cpu),
        borderColor: chartColors.cpu,
        backgroundColor: chartColors.cpu + '20',
        borderWidth: 2,
        fill: false,
        tension: 0.4,
        pointRadius: 3,
        pointBackgroundColor: chartColors.cpu,
        pointBorderColor: '#fff',
        pointBorderWidth: 2
      },
      {
        label: 'Memory Usage (%)',
        data: processedData.map((point: MetricPoint) => point.memory),
        borderColor: chartColors.memory,
        backgroundColor: chartColors.memory + '20',
        borderWidth: 2,
        fill: false,
        tension: 0.4,
        pointRadius: 3,
        pointBackgroundColor: chartColors.memory,
        pointBorderColor: '#fff',
        pointBorderWidth: 2
      }
    ]
  };

  const options = {
    ...defaultChartOptions,
    plugins: {
      ...defaultChartOptions.plugins,
      title: {
        display: false
      },
      tooltip: {
        ...defaultChartOptions.plugins.tooltip,
        callbacks: {
          label: function(context: any) {
            return `${context.dataset.label}: ${context.parsed.y.toFixed(1)}%`;
          }
        }
      }
    },
    scales: {
      ...defaultChartOptions.scales,
      y: {
        ...defaultChartOptions.scales.y,
        min: 0,
        max: 100,
        ticks: {
          ...defaultChartOptions.scales.y.ticks,
          callback: function(value: any) {
            return value + '%';
          }
        }
      }
    }
  };

  return (
    <ChartContainer title="CPU & Memory Usage" height={300}>
      <Line data={chartData} options={options} />
    </ChartContainer>
  );
}