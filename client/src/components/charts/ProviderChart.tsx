import { Pie } from 'react-chartjs-2';
import { useQuery } from '@tanstack/react-query';
import ChartContainer, { defaultChartOptions, chartColors } from './ChartContainer';
import { Loader2 } from 'lucide-react';

export default function ProviderChart() {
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
      <ChartContainer title="Cost Distribution by Provider" height={300}>
        <div className="flex items-center justify-center h-full">
          <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
          <span className="ml-2 text-gray-600 dark:text-gray-400">Loading provider data...</span>
        </div>
      </ChartContainer>
    );
  }

  if (error || !metrics?.data) {
    return (
      <ChartContainer title="Cost Distribution by Provider" height={300}>
        <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
          No provider data available
        </div>
      </ChartContainer>
    );
  }

  // Aggregate cost data by provider
  const providerCosts = {
    aws: 0,
    gcp: 0,
    azure: 0
  };

  metrics.data.forEach((metric: any) => {
    if (providerCosts.hasOwnProperty(metric.provider)) {
      providerCosts[metric.provider as keyof typeof providerCosts] += metric.cost_inr;
    }
  });

  // Filter out providers with zero costs
  const activeProviders = Object.entries(providerCosts)
    .filter(([, cost]) => cost > 0)
    .map(([provider, cost]) => ({
      provider: provider.toUpperCase(),
      cost: Math.round(cost),
      percentage: 0
    }));

  // Calculate percentages
  const totalCost = activeProviders.reduce((sum, p) => sum + p.cost, 0);
  activeProviders.forEach(p => {
    p.percentage = totalCost > 0 ? (p.cost / totalCost) * 100 : 0;
  });

  if (activeProviders.length === 0) {
    return (
      <ChartContainer title="Cost Distribution by Provider" height={300}>
        <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
          No cost data available
        </div>
      </ChartContainer>
    );
  }

  const chartData = {
    labels: activeProviders.map(p => p.provider),
    datasets: [
      {
        data: activeProviders.map(p => p.cost),
        backgroundColor: [
          chartColors.aws + '80',
          chartColors.gcp + '80',
          chartColors.azure + '80'
        ].slice(0, activeProviders.length),
        borderColor: [
          chartColors.aws,
          chartColors.gcp,
          chartColors.azure
        ].slice(0, activeProviders.length),
        borderWidth: 2,
        hoverOffset: 10
      }
    ]
  };

  const options = {
    ...defaultChartOptions,
    plugins: {
      ...defaultChartOptions.plugins,
      legend: {
        position: 'right' as const,
        labels: {
          usePointStyle: true,
          pointStyle: 'circle',
          font: {
            size: 12
          },
          generateLabels: function(chart: any) {
            const data = chart.data;
            return data.labels.map((label: string, index: number) => {
              const provider = activeProviders[index];
              return {
                text: `${label}: ₹${provider.cost.toLocaleString()} (${provider.percentage.toFixed(1)}%)`,
                fillStyle: data.datasets[0].backgroundColor[index],
                strokeStyle: data.datasets[0].borderColor[index],
                lineWidth: data.datasets[0].borderWidth,
                pointStyle: 'circle',
                hidden: false,
                index: index
              };
            });
          }
        }
      },
      tooltip: {
        ...defaultChartOptions.plugins.tooltip,
        callbacks: {
          label: function(context: any) {
            const provider = activeProviders[context.dataIndex];
            return [
              `${provider.provider}: ₹${provider.cost.toLocaleString()}`,
              `Percentage: ${provider.percentage.toFixed(1)}%`
            ];
          }
        }
      }
    },
    responsive: true,
    maintainAspectRatio: false
  };

  return (
    <ChartContainer title="Cost Distribution by Provider" height={300}>
      <Pie data={chartData} options={options} />
    </ChartContainer>
  );
}