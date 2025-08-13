import { Request, Response } from 'express';
import { generateOptimizationSuggestions, CloudMetricsData, testGeminiConnection } from '../lib/gemini.js';
import { supabase, isSupabaseMock } from '../lib/supabase.js';
import { authenticateJWT, JWTPayload } from '../lib/auth.js';

/**
 * GET /api/ai/suggestions - Generate AI-powered optimization suggestions
 */
export async function getAISuggestions(req: Request, res: Response) {
  try {
    const user = (req as any).user as JWTPayload;
    const userId = user.userId;

    // Fetch recent metrics data for the authenticated user
    const hoursBack = 24; // Last 24 hours
    const cutoffTime = new Date(Date.now() - hoursBack * 60 * 60 * 1000).toISOString();

    let metrics: any[] = [];
    let error: any = null;
    if (isSupabaseMock) {
      // Simulate a minimal metrics dataset so AI suggestions can work in dev
      const now = Date.now();
      const ts = (m: number) => new Date(now - m).toISOString();
      metrics = [
        { user_id: userId, timestamp: ts(600000), provider: 'aws', instance_id: 'i-0e4acfa45d3f82bc', cpu: 42, memory: 55, network_in: 80, network_out: 40, cost_inr: 1.2, state: 'running' },
        { user_id: userId, timestamp: ts(300000), provider: 'gcp', instance_id: 'gcp-vm-34f2e8a9', cpu: 28, memory: 48, network_in: 60, network_out: 32, cost_inr: 0.9, state: 'running' },
        { user_id: userId, timestamp: ts(120000), provider: 'azure', instance_id: 'az-vm-44d9c7b2', cpu: 65, memory: 70, network_in: 120, network_out: 75, cost_inr: 1.8, state: 'running' },
      ];
    } else {
      const result = await supabase
        .from('cloud_metrics')
        .select('*')
        .eq('user_id', userId)
        .gte('timestamp', cutoffTime)
        .order('timestamp', { ascending: false });
      metrics = result.data || [];
      error = result.error;
    }

    if (error) {
      console.error('❌ Failed to fetch metrics for AI analysis:', error.message);
      return res.status(500).json({
        message: 'Failed to fetch metrics data',
        error: error.message
      });
    }

    if (!metrics || metrics.length === 0) {
      return res.status(200).json({
        suggestions: [],
        message: 'No metrics data available for analysis. Please ensure your cloud resources are connected and generating data.'
      });
    }

    // Aggregate metrics data for AI analysis
    const totalInstances = new Set(metrics.map(m => m.instance_id)).size;
    const totalCostINR = metrics.reduce((sum, m) => sum + m.cost_inr, 0);
    const avgCpuUsage = metrics.reduce((sum, m) => sum + m.cpu, 0) / metrics.length;
    const avgMemoryUsage = metrics.reduce((sum, m) => sum + m.memory, 0) / metrics.length;
    const avgNetworkIn = metrics.reduce((sum, m) => sum + m.network_in, 0) / metrics.length;
    const avgNetworkOut = metrics.reduce((sum, m) => sum + m.network_out, 0) / metrics.length;

    // Calculate provider costs
    const providerCosts = {
      aws: metrics.filter(m => m.provider === 'aws').reduce((sum, m) => sum + m.cost_inr, 0),
      gcp: metrics.filter(m => m.provider === 'gcp').reduce((sum, m) => sum + m.cost_inr, 0),
      azure: metrics.filter(m => m.provider === 'azure').reduce((sum, m) => sum + m.cost_inr, 0)
    };

    // Find top costly instances
    const instanceCosts = new Map<string, { provider: string; totalCost: number; avgCpu: number; avgMemory: number }>();
    
    metrics.forEach(metric => {
      const key = metric.instance_id;
      if (!instanceCosts.has(key)) {
        instanceCosts.set(key, {
          provider: metric.provider,
          totalCost: 0,
          avgCpu: 0,
          avgMemory: 0
        });
      }
      const instance = instanceCosts.get(key)!;
      instance.totalCost += metric.cost_inr;
      instance.avgCpu += metric.cpu;
      instance.avgMemory += metric.memory;
    });

    // Calculate averages and sort by cost
    const topCostlyInstances = Array.from(instanceCosts.entries())
      .map(([instanceId, data]) => {
        const instanceMetrics = metrics.filter(m => m.instance_id === instanceId);
        return {
          instanceId,
          provider: data.provider,
          costINR: data.totalCost,
          cpu: data.avgCpu / instanceMetrics.length,
          memory: data.avgMemory / instanceMetrics.length
        };
      })
      .sort((a, b) => b.costINR - a.costINR)
      .slice(0, 5);

    const metricsData: CloudMetricsData = {
      totalInstances,
      totalCostINR,
      avgCpuUsage,
      avgMemoryUsage,
      avgNetworkIn,
      avgNetworkOut,
      providerCosts,
      topCostlyInstances,
      timeRange: `Last ${hoursBack} hours`
    };

    console.log('🤖 Generating AI suggestions for user:', userId);
    console.log('📊 Metrics summary:', {
      instances: totalInstances,
      cost: totalCostINR.toFixed(2),
      cpu: avgCpuUsage.toFixed(1),
      memory: avgMemoryUsage.toFixed(1)
    });

    // Generate AI suggestions
    const suggestions = await generateOptimizationSuggestions(metricsData);

    console.log('✅ Generated', suggestions.length, 'AI suggestions');

    res.json({
      suggestions,
      metricsData: {
        totalInstances,
        totalCostINR: Math.round(totalCostINR),
        avgCpuUsage: Math.round(avgCpuUsage * 10) / 10,
        avgMemoryUsage: Math.round(avgMemoryUsage * 10) / 10,
        timeRange: metricsData.timeRange
      },
      generatedAt: new Date().toISOString()
    });

  } catch (error: any) {
    console.error('❌ AI suggestions generation failed:', error.message);
    res.status(500).json({
      message: 'Failed to generate optimization suggestions',
      error: error.message
    });
  }
}

/**
 * GET /api/ai/status - Check Gemini AI connection status
 */
export async function getAIStatus(req: Request, res: Response) {
  try {
    const isConnected = await testGeminiConnection();
    
    res.json({
      connected: isConnected || process.env.NODE_ENV === 'development',
      provider: 'Google Gemini',
      model: 'gemini-2.5-flash',
      capabilities: [
        'Cost optimization analysis',
        'Resource right-sizing recommendations',
        'Multi-cloud strategy suggestions',
        'Performance optimization insights'
      ]
    });
  } catch (error: any) {
    console.error('❌ AI status check failed:', error.message);
    res.status(500).json({
      connected: false,
      error: error.message
    });
  }
}