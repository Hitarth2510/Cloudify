import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { supabase, IS_MOCK_MODE } from '@/lib/supabase';
import { getJWTFromRequest } from '@/lib/auth';
import crypto from 'crypto';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

interface AggregatedMetrics {
  instance_id: string;
  provider: string;
  instance_type: string;
  region: string;
  hourly_inr: number;
  cpu_avg: number;
  memory_avg: number;
  network_avg: number;
  cost_inr_sum: number;
  idle_minutes: number;
  total_minutes: number;
}

interface AISuggestionAction {
  type: 'terminate_idle' | 'downsize' | 'schedule_offhours' | 'rightsizing';
  targets: string[];
  estimated_saving_inr_month: number;
  confidence: number;
  why: string[];
}

interface FormattedAISuggestion {
  id: string;
  resource_id: string;
  resource_name: string;
  suggestion_type: string;
  title: string;
  description: string;
  potential_savings: number;
  confidence: number;
  impact: string;
  created_at: string;
}

export async function GET(request: NextRequest) {
  try {
    const user = getJWTFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let metrics: any[] = [];
    let resources: any[] = [];

    if (IS_MOCK_MODE) {
      console.log('🔄 Using mock AI suggestions data for development');
      
      // Mock metrics data for AI analysis
      const mockMetrics = [
        {
          instance_id: 'i-0e4acfa45d3',
          provider: 'aws',
          cpu: 12,
          memory: 35,
          network_in: 15,
          network_out: 8,
          cost_inr: 0.35,
          timestamp: new Date().toISOString()
        },
        {
          instance_id: 'gcp-vm-34f2',
          provider: 'gcp',
          cpu: 65,
          memory: 78,
          network_in: 45,
          network_out: 32,
          cost_inr: 0.52,
          timestamp: new Date().toISOString()
        },
        {
          instance_id: 'az-vm-44d9c7b2',
          provider: 'azure',
          cpu: 28,
          memory: 42,
          network_in: 22,
          network_out: 18,
          cost_inr: 0.62,
          timestamp: new Date().toISOString()
        },
        {
          instance_id: 'i-07f8b9e2a1c',
          provider: 'aws',
          cpu: 8,
          memory: 15,
          network_in: 2,
          network_out: 1,
          cost_inr: 0.78,
          timestamp: new Date().toISOString()
        }
      ];

      // Mock resources data
      const mockResources = [
        { instance_id: 'i-0e4acfa45d3', instance_type: 't3.medium', region: 'ap-south-1', hourly_inr: 12.50 },
        { instance_id: 'gcp-vm-34f2', instance_type: 'n1-standard-2', region: 'asia-south1', hourly_inr: 18.75 },
        { instance_id: 'az-vm-44d9c7b2', instance_type: 'Standard_D2s_v3', region: 'Central India', hourly_inr: 22.30 },
        { instance_id: 'i-07f8b9e2a1c', instance_type: 'm5.large', region: 'ap-south-1', hourly_inr: 28.00 }
      ];

      metrics = mockMetrics;
      resources = mockResources;
      
    } else {
      // Query last 60 minutes of metrics
      const cutoffTime = new Date(Date.now() - 60 * 60 * 1000).toISOString();
      
      const { data: metricsData, error: metricsError } = await supabase!
        .from('cloud_metrics')
        .select(`
          instance_id,
          provider,
          cpu,
          memory,
          network_in,
          network_out,
          cost_inr,
          timestamp
        `)
        .eq('user_id', user.userId)
        .gte('timestamp', cutoffTime)
        .order('timestamp', { ascending: true });

      if (metricsError) {
        throw metricsError;
      }

      if (!metricsData || metricsData.length === 0) {
        return NextResponse.json({
          suggestions: [],
          message: 'No recent metrics data available for analysis'
        });
      }

      // Get resource details
      const { data: resourcesData, error: resourcesError } = await supabase!
        .from('resources')
        .select('instance_id, instance_type, region, hourly_inr')
        .eq('user_id', user.userId);

      if (resourcesError) {
        throw resourcesError;
      }

      metrics = metricsData;
      resources = resourcesData || [];
    }

    // Aggregate metrics per instance
    const aggregated = new Map<string, AggregatedMetrics>();
    
    metrics.forEach(metric => {
      const key = metric.instance_id;
      const resource = resources?.find(r => r.instance_id === key);
      
      if (!aggregated.has(key)) {
        aggregated.set(key, {
          instance_id: key,
          provider: metric.provider,
          instance_type: resource?.instance_type || 'unknown',
          region: resource?.region || 'unknown',
          hourly_inr: resource?.hourly_inr || 0,
          cpu_avg: 0,
          memory_avg: 0,
          network_avg: 0,
          cost_inr_sum: 0,
          idle_minutes: 0,
          total_minutes: 0
        });
      }
      
      const agg = aggregated.get(key)!;
      agg.cpu_avg += metric.cpu;
      agg.memory_avg += metric.memory;
      agg.network_avg += (metric.network_in + metric.network_out) / 2;
      agg.cost_inr_sum += metric.cost_inr;
      agg.total_minutes += 1;
      
      if (metric.cpu < 10) {
        agg.idle_minutes += 1;
      }
    });

    // Calculate averages
    aggregated.forEach(agg => {
      if (agg.total_minutes > 0) {
        agg.cpu_avg /= agg.total_minutes;
        agg.memory_avg /= agg.total_minutes;
        agg.network_avg /= agg.total_minutes;
      }
    });

    const aggregatedArray = Array.from(aggregated.values());

    // Create context hash for caching
    const cutoffTime = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const contextData = {
      user_id: user.userId,
      time_range: cutoffTime,
      metrics_count: metrics.length,
      instances: aggregatedArray.map(a => ({
        id: a.instance_id,
        cpu: Math.round(a.cpu_avg),
        memory: Math.round(a.memory_avg),
        cost: Math.round(a.cost_inr_sum * 100)
      }))
    };
    const contextHash = crypto.createHash('md5').update(JSON.stringify(contextData)).digest('hex');

    let suggestions: AISuggestionAction[] = [];

    // Check for cached suggestions (only in real mode)
    if (!IS_MOCK_MODE && supabase) {
      const { data: cachedSuggestions } = await supabase
        .from('ai_suggestions')
        .select('suggestions')
        .eq('user_id', user.userId)
        .eq('context_hash', contextHash)
        .gte('created_at', new Date(Date.now() - 30 * 60 * 1000).toISOString()) // 30 minutes cache
        .order('created_at', { ascending: false })
        .limit(1);

      if (cachedSuggestions && cachedSuggestions.length > 0) {
        return NextResponse.json({
          suggestions: cachedSuggestions[0].suggestions,
          cached: true,
          generated_at: new Date().toISOString()
        });
      }
    }

    // Try Gemini AI first
    try {
      if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here') {
        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
        
        const prompt = `
Analyze this cloud infrastructure data and provide cost optimization suggestions.

Current Infrastructure (Last 60 minutes):
${aggregatedArray.map(agg => `
- Instance: ${agg.instance_id} (${agg.provider}/${agg.instance_type})
  - Region: ${agg.region}
  - Hourly Cost: ₹${agg.hourly_inr}
  - CPU Average: ${agg.cpu_avg.toFixed(1)}%
  - Memory Average: ${agg.memory_avg.toFixed(1)}%
  - Idle Time: ${agg.idle_minutes}/${agg.total_minutes} minutes
  - Total Cost (period): ₹${agg.cost_inr_sum.toFixed(2)}
`).join('\n')}

Provide 3-5 optimization suggestions in this exact JSON format:
{
  "actions": [
    {
      "type": "terminate_idle|downsize|schedule_offhours|rightsizing",
      "targets": ["instance_id"],
      "estimated_saving_inr_month": 1000,
      "confidence": 0.85,
      "why": ["CPU usage consistently below 10%", "Instance oversized for workload"]
    }
  ]
}

Focus on:
1. Instances with CPU < 20% (candidate for downsizing/termination)
2. High-cost instances with low utilization
3. Right-sizing opportunities
4. Scheduling optimizations

Return only valid JSON, no additional text.
`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        
        try {
          const parsed = JSON.parse(text);
          if (parsed.actions && Array.isArray(parsed.actions)) {
            suggestions = parsed.actions;
          }
        } catch (parseError) {
          console.warn('❌ Failed to parse Gemini response, using fallback');
        }
      }
    } catch (geminiError) {
      console.warn('❌ Gemini API failed, using fallback suggestions:', geminiError);
    }

    // Fallback suggestions if Gemini fails
    if (suggestions.length === 0) {
      suggestions = generateFallbackSuggestions(aggregatedArray);
    }

    // Store suggestions in database (only in real mode)
    if (!IS_MOCK_MODE && supabase) {
      await supabase
        .from('ai_suggestions')
        .insert({
          user_id: user.userId,
          time_range: `[${cutoffTime}, ${new Date().toISOString()}]`,
          context_hash: contextHash,
          suggestions: suggestions
        });
    }

    // Format suggestions for frontend
    const formattedSuggestions = formatSuggestionsForFrontend(suggestions, resources);

    return NextResponse.json({
      suggestions: formattedSuggestions,
      cached: false,
      generated_at: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ AI suggestions error:', error);
    return NextResponse.json(
      { error: 'Failed to generate AI suggestions' },
      { status: 500 }
    );
  }
}

function generateFallbackSuggestions(aggregated: AggregatedMetrics[]): AISuggestionAction[] {
  const suggestions: AISuggestionAction[] = [];

  // Find idle instances (CPU < 15%)
  const idleInstances = aggregated.filter(agg => agg.cpu_avg < 15);
  if (idleInstances.length > 0) {
    suggestions.push({
      type: 'terminate_idle',
      targets: idleInstances.map(i => i.instance_id),
      estimated_saving_inr_month: idleInstances.reduce((sum, i) => sum + (i.hourly_inr * 24 * 30), 0),
      confidence: 0.9,
      why: [
        `${idleInstances.length} instances with CPU usage below 15%`,
        'High idle time indicates potential waste'
      ]
    });
  }

  // Find candidates for downsizing (CPU < 40% but > 15%)
  const downsizeCandidates = aggregated.filter(agg => agg.cpu_avg > 15 && agg.cpu_avg < 40 && agg.hourly_inr > 15);
  if (downsizeCandidates.length > 0) {
    suggestions.push({
      type: 'downsize',
      targets: downsizeCandidates.map(i => i.instance_id),
      estimated_saving_inr_month: downsizeCandidates.reduce((sum, i) => sum + (i.hourly_inr * 0.5 * 24 * 30), 0),
      confidence: 0.75,
      why: [
        'CPU utilization suggests smaller instance types would suffice',
        'Potential 50% cost savings with right-sizing'
      ]
    });
  }

  // Schedule optimization for consistent low usage
  const scheduleOptimization = aggregated.filter(agg => agg.cpu_avg < 25 && agg.idle_minutes > agg.total_minutes * 0.6);
  if (scheduleOptimization.length > 0) {
    suggestions.push({
      type: 'schedule_offhours',
      targets: scheduleOptimization.map(i => i.instance_id),
      estimated_saving_inr_month: scheduleOptimization.reduce((sum, i) => sum + (i.hourly_inr * 16 * 30), 0),
      confidence: 0.8,
      why: [
        'Instances show patterns suitable for scheduled shutdown',
        'Stop during off-hours (16h/day) for significant savings'
      ]
    });
  }

  return suggestions.slice(0, 5); // Limit to 5 suggestions
}

function formatSuggestionsForFrontend(
  suggestions: AISuggestionAction[], 
  resources: any[]
): FormattedAISuggestion[] {
  const formatted: FormattedAISuggestion[] = [];
  
  suggestions.forEach((suggestion, index) => {
    suggestion.targets.forEach((target, targetIndex) => {
      const resource = resources.find(r => r.instance_id === target);
      const suggestionId = `${suggestion.type}-${target}-${Date.now()}-${index}-${targetIndex}`;
      
      // Determine impact based on estimated savings
      const monthlySavings = suggestion.estimated_saving_inr_month;
      let impact: string;
      if (monthlySavings > 15000) {
        impact = 'high';
      } else if (monthlySavings > 5000) {
        impact = 'medium';
      } else {
        impact = 'low';
      }
      
      // Create title and description based on suggestion type
      let title: string;
      let description: string;
      
      switch (suggestion.type) {
        case 'terminate_idle':
          title = `Terminate Idle Instance: ${resource?.name || target}`;
          description = `This instance shows consistently low CPU usage (< 15%). Consider terminating if no longer needed. ${suggestion.why.join(' ')}`;
          break;
        case 'downsize':
          title = `Downsize Instance: ${resource?.name || target}`;
          description = `Current usage patterns suggest a smaller instance type would be sufficient. ${suggestion.why.join(' ')}`;
          break;
        case 'schedule_offhours':
          title = `Schedule Off-hours Shutdown: ${resource?.name || target}`;
          description = `Instance shows low activity patterns suitable for scheduled shutdown during off-hours. ${suggestion.why.join(' ')}`;
          break;
        case 'rightsizing':
          title = `Right-size Instance: ${resource?.name || target}`;
          description = `Optimize instance size based on actual usage patterns for better cost efficiency. ${suggestion.why.join(' ')}`;
          break;
        default:
          title = `Optimize Instance: ${resource?.name || target}`;
          description = suggestion.why.join(' ');
      }
      
      formatted.push({
        id: suggestionId,
        resource_id: target,
        resource_name: resource?.name || `Instance ${target}`,
        suggestion_type: suggestion.type,
        title,
        description,
        potential_savings: suggestion.estimated_saving_inr_month / (24 * 30), // Convert to hourly
        confidence: suggestion.confidence * 100, // Convert to percentage
        impact,
        created_at: new Date().toISOString()
      });
    });
  });
  
  return formatted;
}
