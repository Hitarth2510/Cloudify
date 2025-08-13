import { Line } from 'react-chartjs-2';
import { useQuery } from '@tanstack/react-query';
import ChartContainer, { defaultChartOptions, chartColors } from './ChartContainer';
import { Loader2 } from 'lucide-react';

export default function NetworkChart() {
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
      <ChartContainer title="Network Traffic Trends" height={300}>
        <div className="flex items-center justify-center h-full">
          <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
          <span className="ml-2 text-gray-600 dark:text-gray-400">Loading network data...</span>
        </div>
      </ChartContainer>
    );
  }

  if (error || !metrics?.data) {
    return (
      <ChartContainer title="Network Traffic Trends" height={300}>
        <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
          No network data available
        </div>
      </ChartContainer>
    );
  }

  // Group by timestamp and calculate averages
  const networkData = new Map<string, { networkIn: number; networkOut: number; count: number }>();
  
  metrics.data.forEach((metric: any) => {
    const timestamp = new Date(metric.timestamp).toLocaleTimeString('en-US', { 
      hour12: false, 
      hour: '2-digit', 
      minute: '2-digit' 
    });
    
    if (!networkData.has(timestamp)) {
      networkData.set(timestamp, { networkIn: 0, networkOut: 0, count: 0 });
    }
    
    const data = networkData.get(timestamp)!;
    data.networkIn += metric.network_in;
    data.networkOut += metric.network_out;
    data.count += 1;
  });

  // Convert to arrays and calculate averages
  const processedData = Array.from(networkData.entries())
    .map(([timestamp, data]) => ({
      timestamp,
      networkIn: data.networkIn / data.count,
      networkOut: data.networkOut / data.count
    }))
    .slice(-30); // Show last 30 data points

  const chartData = {
    labels: processedData.map(point => point.timestamp),
    datasets: [
      {
        label: 'Network In (MB/s)',
        data: processedData.map(point => point.networkIn),
        borderColor: chartColors.network,
        backgroundColor: chartColors.network + '20',
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointRadius: 2,
        pointBackgroundColor: chartColors.network,
        pointBorderColor: '#fff',
        pointBorderWidth: 1
      },
      {
        label: 'Network Out (MB/s)',
        data: processedData.map(point => point.networkOut),
        borderColor: chartColors.cost,
        backgroundColor: chartColors.cost + '20',
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointRadius: 2,
        pointBackgroundColor: chartColors.cost,
        pointBorderColor: '#fff',
        pointBorderWidth: 1
      }
    ]
  };

  const options = {
    ...defaultChartOptions,
    plugins: {
      ...defaultChartOptions.plugins,
      tooltip: {
        ...defaultChartOptions.plugins.tooltip,
        callbacks: {
          label: function(context: any) {
            return `${context.dataset.label}: ${context.parsed.y.toFixed(2)} MB/s`;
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
            return value.toFixed(1) + ' MB/s';
          }
        }
      }
    },
    elements: {
      point: {
        hoverRadius: 6
      }
    }
  };

  return (
    <ChartContainer title="Network Traffic Trends" height={300}>
      <Line data={chartData} options={options} />
    </ChartContainer>
  );
}