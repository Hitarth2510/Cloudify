import { NextRequest, NextResponse } from 'next/server';
import { supabase, IS_MOCK_MODE } from '@/lib/supabase';
import { getJWTFromRequest } from '@/lib/auth';
import { mockDB } from '@/lib/mockDatabase';
import { USE_SUPABASE_REALTIME, convertUsdToInr } from '@/lib/supabase-realtime';

// Mock data for development
const MOCK_RESOURCES = [
  {
    id: '1',
    user_id: '1',
    provider: 'aws',
    instance_id: 'i-0e4acfa45d3',
    name: 'Web Server 1',
    instance_type: 't3.medium',
    region: 'ap-south-1',
    state: 'running',
    cost_per_hour: 12.50,
    hourly_inr: 12.50,
    created_at: new Date().toISOString()
  },
  {
    id: '2',
    user_id: '1',
    provider: 'gcp',
    instance_id: 'gcp-vm-34f2',
    name: 'Analytics Server',
    instance_type: 'n1-standard-2',
    region: 'asia-south1',
    state: 'running',
    cost_per_hour: 18.75,
    hourly_inr: 18.75,
    created_at: new Date().toISOString()
  },
  {
    id: '3',
    user_id: '1',
    provider: 'azure',
    instance_id: 'az-vm-44d9c7b2',
    name: 'Database Server',
    instance_type: 'Standard_D2s_v3',
    region: 'Central India',
    state: 'running',
    cost_per_hour: 22.30,
    hourly_inr: 22.30,
    created_at: new Date().toISOString()
  },
  {
    id: '4',
    user_id: '1',
    provider: 'aws',
    instance_id: 'i-07f8b9e2a1c',
    name: 'Backend API',
    instance_type: 'm5.large',
    region: 'ap-south-1',
    state: 'stopped',
    cost_per_hour: 28.00,
    hourly_inr: 28.00,
    created_at: new Date().toISOString()
  }
];

export async function GET(request: NextRequest) {
  try {
    const user = getJWTFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get time range from query params (default to last 15 minutes)
    const url = new URL(request.url);
    const minutes = parseInt(url.searchParams.get('minutes') || '15');
    const cutoffTime = new Date(Date.now() - minutes * 60 * 1000).toISOString();

    let resources: any[] = [];
    let metrics: any[] = [];
    let connectedProviders: string[] = [];

    if (USE_SUPABASE_REALTIME && supabase) {
      console.log('📊 Using real Supabase data for dashboard');
      
      // Fetch resources from Supabase
      const resourcesResult = await supabase
        .from('resources')
        .select('*')
        .order('created_at', { ascending: false });

      if (resourcesResult.error) {
        throw resourcesResult.error;
      }

      resources = resourcesResult.data || [];
      connectedProviders = Array.from(new Set(resources.map(r => r.provider)));

      // Fetch recent metrics from Supabase
      const metricsResult = await supabase
        .from('cloud_metrics')
        .select('*')
        .gte('timestamp', cutoffTime)
        .order('timestamp', { ascending: true });

      if (metricsResult.error) {
        throw metricsResult.error;
      }

      metrics = (metricsResult.data || []).map(metric => ({
        ...metric,
        cost_inr: convertUsdToInr(metric.cost_usd || 0)
      }));

      console.log(`📈 Retrieved ${metrics.length} metrics and ${resources.length} resources from Supabase`);

    } else if (IS_MOCK_MODE) {
      console.log('🔄 Using mock dashboard data for development');
      
      // Use enhanced mock database
      resources = mockDB.getResourcesByUserId(user.userId);
      connectedProviders = ['aws', 'gcp', 'azure'];
      
      // Generate real-time metrics if needed
      const cutoffTime = new Date(Date.now() - minutes * 60 * 1000);
      const existingMetrics = mockDB.getMetricsByUserId(user.userId, cutoffTime);
      
      if (existingMetrics.length < 20) {
        // Generate more metrics if we don't have enough recent data
        for (let i = 0; i < 20; i++) {
          mockDB.generateRealtimeMetrics(user.userId);
          // Small delay to create time variation
          await new Promise(resolve => setTimeout(resolve, 10));
        }
      }
      
      metrics = mockDB.getMetricsByUserId(user.userId, cutoffTime);
      
    } else {
      // Fallback to legacy Supabase queries or mock data
      if (!IS_MOCK_MODE && supabase) {
        const { data: connections, error: connectionsError } = await supabase
          .from('cloud_connections')
          .select('provider')
          .eq('user_id', user.userId);

        if (connectionsError) {
          throw connectionsError;
        }

        connectedProviders = connections?.map(c => c.provider) || [];

        // Fetch resources
        const { data: resourcesData, error: resourcesError } = await supabase
          .from('resources')
          .select('*')
          .eq('user_id', user.userId)
          .in('provider', connectedProviders.length > 0 ? connectedProviders : ['aws', 'gcp', 'azure']);

        if (resourcesError) {
          throw resourcesError;
        }

        resources = resourcesData || [];

        // Fetch recent metrics
        const { data: metricsData, error: metricsError } = await supabase
          .from('cloud_metrics')
          .select('*')
          .eq('user_id', user.userId)
          .gte('timestamp', cutoffTime)
          .order('timestamp', { ascending: true });

        if (metricsError) {
          throw metricsError;
        }

        metrics = metricsData || [];

        // Generate synthetic data if no real metrics exist
        if (metrics.length === 0) {
          metrics = generateSyntheticMetrics(user.userId, resources, minutes);
        }
      } else {
        // Use mock data as final fallback
        resources = MOCK_RESOURCES;
        metrics = generateSyntheticMetrics(user.userId, resources, minutes);
        connectedProviders = ['aws', 'gcp', 'azure'];
      }
    }

    // Process metrics for charts
    const processedMetrics = processMetricsForCharts(metrics);
    const totalCost = resources.filter(r => r.state === 'running').reduce((sum, r) => sum + (r.cost_per_hour || r.hourly_inr), 0);
    const monthlyCost = totalCost * 24 * 30;
    const costByProvider = calculateProviderCosts(resources);

    return NextResponse.json({
      metrics: processedMetrics.slice(-20), // Last 20 data points for charts
      resources: resources.map(r => ({
        id: r.id,
        name: r.name,
        provider: r.provider,
        instance_type: r.instance_type,
        state: r.state,
        cost_per_hour: r.cost_per_hour || r.hourly_inr,
        region: r.region
      })),
      totalCost,
      monthlyCost,
      costByProvider,
      connectedProviders,
      lastUpdated: new Date().toISOString(),
      timeRange: `Last ${minutes} minutes`,
      mock: IS_MOCK_MODE
    });

  } catch (error) {
    console.error('❌ Dashboard data error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dashboard data' },
      { status: 500 }
    );
  }
}

function processMetricsForCharts(metrics: any[]) {
  // Group metrics by timestamp and calculate averages
  const timePoints = new Map();

  metrics.forEach(metric => {
    const timeKey = new Date(metric.timestamp).toISOString();
    
    if (!timePoints.has(timeKey)) {
      timePoints.set(timeKey, {
        timestamp: timeKey,
        cpu_usage: [],
        memory_usage: [],
        network_in: [],
        network_out: [],
        cost_per_hour: []
      });
    }

    const point = timePoints.get(timeKey);
    point.cpu_usage.push(metric.cpu);
    point.memory_usage.push(metric.memory);
    point.network_in.push(metric.network_in);
    point.network_out.push(metric.network_out);
    point.cost_per_hour.push(metric.cost_inr);
  });

  // Calculate averages for each time point
  return Array.from(timePoints.entries()).map(([timestamp, data]) => ({
    timestamp,
    cpu_usage: data.cpu_usage.reduce((a: number, b: number) => a + b, 0) / data.cpu_usage.length,
    memory_usage: data.memory_usage.reduce((a: number, b: number) => a + b, 0) / data.memory_usage.length,
    network_in: data.network_in.reduce((a: number, b: number) => a + b, 0) / data.network_in.length,
    network_out: data.network_out.reduce((a: number, b: number) => a + b, 0) / data.network_out.length,
    cost_per_hour: data.cost_per_hour.reduce((a: number, b: number) => a + b, 0)
  })).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
}

function calculateProviderCosts(resources: any[]) {
  const costs = { aws: 0, gcp: 0, azure: 0 };
  
  resources.filter(r => r.state === 'running').forEach(resource => {
    const costPerHour = resource.cost_per_hour || resource.hourly_inr;
    costs[resource.provider as keyof typeof costs] += costPerHour;
  });

  return costs;
}

function generateSyntheticMetrics(userId: string, resources: any[], minutes: number): any[] {
  const syntheticMetrics: any[] = [];
  const now = Date.now();
  const intervalMs = 20000; // 20 seconds
  const pointCount = Math.floor((minutes * 60 * 1000) / intervalMs);

  for (let i = 0; i < pointCount; i++) {
    const timestamp = new Date(now - (pointCount - i) * intervalMs).toISOString();
    
    resources.forEach(resource => {
      if (resource.state === 'running') {
        const baseTimestamp = now - (pointCount - i) * intervalMs;
        const timeVariation = Math.sin(baseTimestamp / 60000) * 0.3;
        
        syntheticMetrics.push({
          id: `synthetic-${i}-${resource.instance_id}`,
          user_id: userId,
          timestamp,
          provider: resource.provider,
          instance_id: resource.instance_id,
          cpu: Math.max(5, Math.min(95, 35 + Math.sin(baseTimestamp / 120000 + i) * 25 + timeVariation * 15 + Math.random() * 10)),
          memory: Math.max(10, Math.min(90, 55 + Math.cos(baseTimestamp / 180000 + i) * 20 + timeVariation * 10 + Math.random() * 8)),
          network_in: Math.max(0, 40 + Math.sin(baseTimestamp / 90000 + i) * 30 + Math.random() * 20),
          network_out: Math.max(0, 25 + Math.cos(baseTimestamp / 100000 + i) * 25 + Math.random() * 15),
          cost_inr: resource.hourly_inr * (intervalMs / 3600000),
          state: resource.state
        });
      }
    });
  }

  return syntheticMetrics;
}
