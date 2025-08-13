import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAppContext } from '@/contexts/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Activity,
  RefreshCw,
  Database,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';

import MetricsChart from '@/components/MetricsChart';
import InstancesTable from '@/components/InstancesTable';
import { DatabaseSetup } from '@/components/DatabaseSetup';
import { useSupabaseStream } from '@/hooks/useSupabaseStream';
import PerformanceChart from '@/components/charts/PerformanceChart';
import CostChart from '@/components/charts/CostChart';
import ProviderChart from '@/components/charts/ProviderChart';
import NetworkChart from '@/components/charts/NetworkChart';
import { AISuggestionsPanel } from '@/components/AISuggestionsPanel';
import { AIStatusIndicator } from '@/components/AIStatusIndicator';

interface DashboardProps {
  onShowToast: (message: string, type: 'success' | 'info' | 'warning' | 'error') => void;
}

export function Dashboard({ onShowToast }: DashboardProps) {
  const { state } = useAppContext();
  const [databaseStatus, setDatabaseStatus] = useState<any>(null);
  
  // Real-time Supabase streaming with authenticated user
  const supabaseStream = useSupabaseStream(state.user?.id);
  
  // Convert Supabase format to component format
  const points = supabaseStream.points.map(p => ({
    ts: p.timestamp,
    cpu: p.cpu,
    mem: p.memory,
    cost: p.cost,
    costUsd: p.cost, // INR value used as cost
    netIn: 0,
    netOut: 0,
    provider: p.provider,
    instances: 1
  }));

  const instances = supabaseStream.instances.map(i => ({
    id: i.id,
    provider: i.provider,
    type: 'Cloud Instance',
    region: 'India',
    cpu: i.cpu,
    memory: i.memory,
    vcpu: 2,
    memGb: 4,
    hourlyUsd: i.cost, // Actually INR
    state: i.state,
    network: i.network
  }));

  const { isConnected, isReconnecting, streamError } = supabaseStream;

  // Calculate real-time metrics from database data
  const totalCost = instances
    .filter(i => i.state === 'running')
    .reduce((sum, i) => sum + i.hourlyUsd, 0);
    
  const runningInstances = instances.filter(i => i.state === 'running').length;
  const totalInstances = instances.length;
  
  const avgCpu = instances.length > 0 
    ? instances.reduce((sum, i) => sum + i.cpu, 0) / instances.length 
    : 0;
    
  const avgMemory = instances.length > 0 
    ? instances.reduce((sum, i) => sum + i.memory, 0) / instances.length 
    : 0;

  return (
    <div className="flex h-[calc(100vh-4rem)]">
      {/* Main Dashboard Content */}
      <div className="flex-1 bg-gray-50 dark:bg-gray-900 overflow-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Cloud Cost Dashboard
              </h1>
              <p className="mt-2 text-gray-600 dark:text-gray-400">
                Real-time monitoring of your cloud infrastructure costs and performance
              </p>
            </div>
            <div className="flex items-center gap-2">
              {/* Time Zone Indicator */}
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                IST (UTC+5:30) • Live every 5s
              </span>
              
              {/* AI Status Indicator */}
              <AIStatusIndicator />
              
              {/* Sandbox Mode Indicator */}
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                🔒 Sandbox Mode
              </span>
              
              {/* Connection Status */}
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                isConnected 
                  ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                  : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
              }`}>
                {isConnected ? (
                  <>
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Live
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-3 h-3 mr-1" />
                    Disconnected
                  </>
                )}
              </span>
              {isReconnecting && (
                <RefreshCw className="w-4 h-4 animate-spin text-blue-500" />
              )}
            </div>
          </div>
        </motion.div>

        {/* Database Setup */}
        <DatabaseSetup onStatusChange={setDatabaseStatus} />

        {/* Connection Status */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4" />
                <Label>Database Connection:</Label>
                <span className="text-sm text-muted-foreground">
                  Real-time streaming from Supabase
                </span>
              </div>
              <div className="text-sm text-muted-foreground">
                {databaseStatus?.connected ? '🟢 Connected' : '🔴 Not Connected'}
              </div>
            </div>
            {streamError && (
              <div className="mt-2 text-sm text-red-600 dark:text-red-400">
                Stream Error: {streamError}
              </div>
            )}
            {databaseStatus?.needsSeeding && (
              <div className="mt-2 text-sm text-yellow-600 dark:text-yellow-400">
                Database needs seeding before metrics will appear
              </div>
            )}
          </CardContent>
        </Card>

        {/* Real-time KPI Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Cost</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{totalCost.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</div>
              <p className="text-xs text-muted-foreground">
                Current hourly rate (INR)
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Running Instances</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{runningInstances}/{totalInstances}</div>
              <p className="text-xs text-muted-foreground">
                Active cloud resources
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg CPU Usage</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{avgCpu.toFixed(1)}%</div>
              <p className="text-xs text-muted-foreground">
                Across all instances
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Memory Usage</CardTitle>
              <TrendingDown className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{avgMemory.toFixed(1)}%</div>
              <p className="text-xs text-muted-foreground">
                Memory utilization
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Real-time Metrics Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-8"
        >
          <Card>
            <CardHeader>
              <CardTitle>Real-time Performance Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              {points.length > 0 ? (
                <MetricsChart points={points} />
              ) : (
                <div className="h-64 flex items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <Database className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No metrics data available</p>
                    <p className="text-sm">Seed the database to see real-time charts</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Live Instances Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mb-8"
        >
          <Card>
            <CardHeader>
              <CardTitle>Live Cloud Instances</CardTitle>
            </CardHeader>
            <CardContent>
              {instances.length > 0 ? (
                <InstancesTable instances={instances} />
              ) : (
                <div className="h-32 flex items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <Activity className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p>No instances found</p>
                    <p className="text-sm">Seed the database to see instance data</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Enhanced Charts Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-8"
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <CostChart />
            <ProviderChart />
            <NetworkChart />
          </div>
        </motion.div>

        {/* Status Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="text-center text-sm text-muted-foreground"
        >
          <p>
            Powered by real-time data from Supabase • 
            Updates every 5 seconds • 
            All costs in Indian Rupees (₹)
          </p>
        </motion.div>
        </div>
      </div>

      {/* AI Suggestions Panel */}
      <div className="w-96 bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 overflow-y-auto">
        <div className="p-4">
          <AISuggestionsPanel userId={state.user?.id} />
        </div>
      </div>
    </div>
  );
}