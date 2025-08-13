'use client';

import { useState, useEffect } from 'react';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  TimeScale,
} from 'chart.js';
import 'chartjs-adapter-date-fns';
import { 
  subscribeToCloudMetrics, 
  subscribeToResources, 
  USE_SUPABASE_REALTIME 
} from '@/lib/supabase-realtime';
import RecentActions from '@/components/RecentActions';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  TimeScale
);

interface MetricsData {
  timestamp: string;
  cpu_usage: number;
  memory_usage: number;
  network_in: number;
  network_out: number;
  cost_per_hour: number;
}

interface ResourceData {
  id: string;
  name: string;
  provider: string;
  instance_type: string;
  state: string;
  cost_per_hour: number;
  region: string;
}

interface DashboardData {
  metrics: MetricsData[];
  resources: ResourceData[];
  totalCost: number;
  monthlyCost: number;
  costByProvider: { [key: string]: number };
}

const PROVIDER_COLORS = {
  aws: '#FF9900',
  gcp: '#4285F4',
  azure: '#0078D4',
};

const PROVIDER_LOGOS = {
  aws: '🟠',
  gcp: '🔵',
  azure: '🔷',
};

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [isRealtime, setIsRealtime] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('/api/dashboard/data', {
          credentials: 'include',
        });

        if (response.ok) {
          const result = await response.json();
          setData(result);
          setError('');
          setIsRealtime(!!USE_SUPABASE_REALTIME);
        } else {
          const result = await response.json();
          setError(result.error || 'Failed to fetch dashboard data');
        }
      } catch (err) {
        setError('Network error. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    
    // Set up polling for updates (fallback if no real-time)
    const pollingInterval = setInterval(() => {
      fetchData();
      setLastUpdate(new Date());
    }, USE_SUPABASE_REALTIME ? 30000 : 8000); // 30s for real-time, 8s for mock

    // Set up Supabase real-time subscriptions if available
    let metricsSubscription: any = null;
    let resourcesSubscription: any = null;

    if (USE_SUPABASE_REALTIME) {
      console.log('📡 Setting up real-time subscriptions...');
      
      metricsSubscription = subscribeToCloudMetrics((payload) => {
        console.log('📊 Real-time metric update:', payload);
        fetchData();
        setLastUpdate(new Date());
      });

      resourcesSubscription = subscribeToResources((payload) => {
        console.log('🏗️ Real-time resource update:', payload);
        fetchData();
        setLastUpdate(new Date());
      });
    }

    return () => {
      clearInterval(pollingInterval);
      
      if (metricsSubscription) {
        console.log('📡 Cleaning up metrics subscription');
        metricsSubscription.unsubscribe();
      }
      
      if (resourcesSubscription) {
        console.log('📡 Cleaning up resources subscription');
        resourcesSubscription.unsubscribe();
      }
    };
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const formatCompactCurrency = (amount: number) => {
    if (amount >= 100000) {
      return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        notation: 'compact',
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }).format(amount);
    }
    return formatCurrency(amount);
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">⚠️</div>
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">No data available</p>
      </div>
    );
  }

  // Prepare chart data
  const cpuMemoryData = {
    labels: data.metrics.map(m => formatTimestamp(m.timestamp)),
    datasets: [
      {
        label: 'CPU Usage (%)',
        data: data.metrics.map(m => m.cpu_usage),
        borderColor: '#3B82F6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
      },
      {
        label: 'Memory Usage (%)',
        data: data.metrics.map(m => m.memory_usage),
        borderColor: '#10B981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.4,
      },
    ],
  };

  const networkData = {
    labels: data.metrics.map(m => formatTimestamp(m.timestamp)),
    datasets: [
      {
        label: 'Network In (MB/s)',
        data: data.metrics.map(m => m.network_in),
        borderColor: '#8B5CF6',
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        fill: true,
        tension: 0.4,
      },
      {
        label: 'Network Out (MB/s)',
        data: data.metrics.map(m => m.network_out),
        borderColor: '#F59E0B',
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const costByInstanceData = {
    labels: data.resources.map(r => r.name),
    datasets: [
      {
        label: 'Cost per Hour (INR)',
        data: data.resources.map(r => r.cost_per_hour),
        backgroundColor: data.resources.map(r => PROVIDER_COLORS[r.provider as keyof typeof PROVIDER_COLORS] || '#6B7280'),
      },
    ],
  };

  const costByProviderData = {
    labels: Object.keys(data.costByProvider).map(p => p.toUpperCase()),
    datasets: [
      {
        data: Object.values(data.costByProvider),
        backgroundColor: Object.keys(data.costByProvider).map(p => PROVIDER_COLORS[p as keyof typeof PROVIDER_COLORS] || '#6B7280'),
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: '#374151', // Ensure good contrast on white background
          font: {
            size: 12
          }
        }
      },
      tooltip: {
        backgroundColor: '#1F2937',
        titleColor: '#F9FAFB',
        bodyColor: '#F9FAFB',
        borderColor: '#374151',
        borderWidth: 1,
        callbacks: {
          label: function(context: any) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.y !== null) {
              if (label.includes('Cost')) {
                label += formatCurrency(context.parsed.y);
              } else if (label.includes('%')) {
                label += context.parsed.y.toFixed(1) + '%';
              } else if (label.includes('MB/s')) {
                label += context.parsed.y.toFixed(2) + ' MB/s';
              } else {
                label += context.parsed.y.toFixed(2);
              }
            }
            return label;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          color: '#6B7280', // Gray text for axis labels
          callback: function(value: any) {
            return typeof value === 'number' ? value.toFixed(1) : value;
          }
        },
        grid: {
          color: '#E5E7EB' // Light gray grid lines
        }
      },
      x: {
        ticks: {
          maxTicksLimit: 10,
          color: '#6B7280' // Gray text for axis labels
        },
        grid: {
          color: '#E5E7EB' // Light gray grid lines
        }
      }
    },
  };

  const costChartOptions = {
    ...chartOptions,
    plugins: {
      ...chartOptions.plugins,
      tooltip: {
        ...chartOptions.plugins?.tooltip,
        callbacks: {
          label: function(context: any) {
            return `${context.dataset.label}: ${formatCurrency(context.parsed.y)}`;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          color: '#6B7280',
          callback: function(value: any) {
            return formatCurrency(value);
          }
        },
        grid: {
          color: '#E5E7EB'
        }
      },
      x: {
        ticks: {
          color: '#6B7280'
        },
        grid: {
          color: '#E5E7EB'
        }
      }
    },
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Cloudify Dashboard</h1>
                <p className="text-gray-600 mt-1">Real-time cloud cost optimization insights</p>
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-500">Last updated</div>
                <div className="text-sm font-medium text-gray-900">
                  {lastUpdate.toLocaleString('en-IN', {
                    timeZone: 'Asia/Kolkata',
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                  })} IST
                </div>
                <div className="flex items-center mt-1">
                  <div className={`w-2 h-2 rounded-full mr-2 ${isRealtime ? 'bg-green-500 animate-pulse' : 'bg-blue-500'}`}></div>
                  <span className={`text-xs ${isRealtime ? 'text-green-600' : 'text-blue-600'}`}>
                    {isRealtime ? 'Real-time' : 'Mock Data'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Cost Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <span className="text-2xl">💰</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Current Hourly Cost</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(data.totalCost)}</p>
                <p className="text-xs text-gray-500 mt-1">Real-time active resources</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <span className="text-2xl">📈</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Projected Monthly</p>
                <p className="text-2xl font-bold text-gray-900">{formatCompactCurrency(data.monthlyCost)}</p>
                <p className="text-xs text-gray-500 mt-1">Based on current usage</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <span className="text-2xl">🏗️</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Resources</p>
                <p className="text-2xl font-bold text-gray-900">{data.resources.length}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {data.resources.filter(r => r.state === 'running').length} running, {' '}
                  {data.resources.filter(r => r.state === 'stopped').length} stopped
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">CPU & Memory Usage</h3>
            <div className="h-64">
              <Line data={cpuMemoryData} options={chartOptions} />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Network Traffic</h3>
            <div className="h-64">
              <Line data={networkData} options={chartOptions} />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Cost by Instance</h3>
            <div className="h-64">
              <Bar data={costByInstanceData} options={costChartOptions} />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Cost by Provider</h3>
            <div className="h-64">
              <Doughnut 
                data={costByProviderData} 
                options={{ 
                  responsive: true, 
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'bottom' as const,
                      labels: {
                        color: '#374151', // Dark text for legend
                        font: {
                          size: 12
                        }
                      }
                    },
                    tooltip: {
                      backgroundColor: '#1F2937',
                      titleColor: '#F9FAFB',
                      bodyColor: '#F9FAFB',
                      borderColor: '#374151',
                      borderWidth: 1,
                      callbacks: {
                        label: function(context: any) {
                          const label = context.label || '';
                          const value = context.parsed;
                          const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
                          const percentage = ((value / total) * 100).toFixed(1);
                          return `${label}: ${formatCurrency(value)} (${percentage}%)`;
                        }
                      }
                    }
                  }
                }} 
              />
            </div>
          </div>
        </div>

        {/* Resources Table */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Active Resources</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Resource
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Provider
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Instance Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    State
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Region
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Cost/Hour
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {data.resources.map((resource) => (
                  <tr key={resource.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="text-sm font-medium text-gray-900">{resource.name}</div>
                        <div className="text-sm text-gray-600 ml-2">({resource.id})</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className="mr-2">{PROVIDER_LOGOS[resource.provider as keyof typeof PROVIDER_LOGOS]}</span>
                        <span className="text-sm text-gray-900 uppercase">{resource.provider}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {resource.instance_type}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        resource.state === 'running'
                          ? 'bg-green-100 text-green-800'
                          : resource.state === 'stopped'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {resource.state}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {resource.region}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {formatCurrency(resource.cost_per_hour)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
