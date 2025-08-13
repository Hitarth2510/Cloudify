import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini AI
const apiKey = process.env.GEMINI_API_KEY;
const isDevelopment = process.env.NODE_ENV === 'development';
const useMockData = process.env.USE_MOCK_DATA === 'true';

if (!apiKey || apiKey.trim() === '') {
  if (isDevelopment || useMockData) {
    console.warn('⚠️ Gemini API Key not found. Running in fallback mode for development.');
  } else {
    console.error('❌ Gemini API Key not found or empty. Set GEMINI_API_KEY in environment variables.');
  }
} else {
  console.log('✅ Gemini API Key found, length:', apiKey.length);
}

let genAI: GoogleGenerativeAI | null = null;
let model: any = null;

if (apiKey && apiKey.trim() !== '') {
  try {
    genAI = new GoogleGenerativeAI(apiKey);
    model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
    console.log('✅ Gemini AI initialized successfully');
  } catch (error) {
    console.error('❌ Gemini AI initialization failed:', error);
    if (!isDevelopment && !useMockData) {
      throw error;
    }
  }
}

export interface CloudMetricsData {
  totalInstances: number;
  totalCostINR: number;
  avgCpuUsage: number;
  avgMemoryUsage: number;
  avgNetworkIn: number;
  avgNetworkOut: number;
  providerCosts: {
    aws: number;
    gcp: number;
    azure: number;
  };
  topCostlyInstances: Array<{
    instanceId: string;
    provider: string;
    costINR: number;
    cpu: number;
    memory: number;
  }>;
  timeRange: string;
}

export interface OptimizationSuggestion {
  type: 'cost' | 'performance' | 'security' | 'efficiency';
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  potentialSavings: number; // in INR
  action: string;
  provider?: string;
  instanceId?: string;
}

export async function generateOptimizationSuggestions(
  metricsData: CloudMetricsData
): Promise<OptimizationSuggestion[]> {
  const isDevelopment = process.env.NODE_ENV === 'development';
  const useMockData = process.env.USE_MOCK_DATA === 'true';
  
  if (!model || !apiKey || useMockData) {
    console.log('⚠️ Gemini AI not available or using mock data, using fallback suggestions');
    return generateFallbackSuggestions(metricsData);
  }
  
  try {
    const prompt = `
You are a cloud cost optimization AI expert. Analyze the following cloud infrastructure metrics and provide actionable optimization suggestions.

Current Infrastructure Overview:
- Total Instances: ${metricsData.totalInstances}
- Total Monthly Cost: ₹${metricsData.totalCostINR.toLocaleString()}
- Average CPU Usage: ${metricsData.avgCpuUsage.toFixed(1)}%
- Average Memory Usage: ${metricsData.avgMemoryUsage.toFixed(1)}%
- Average Network In: ${metricsData.avgNetworkIn.toFixed(2)} MB/s
- Average Network Out: ${metricsData.avgNetworkOut.toFixed(2)} MB/s

Provider Cost Breakdown:
- AWS: ₹${metricsData.providerCosts.aws.toLocaleString()}
- GCP: ₹${metricsData.providerCosts.gcp.toLocaleString()}
- Azure: ₹${metricsData.providerCosts.azure.toLocaleString()}

Top Costly Instances:
${metricsData.topCostlyInstances.map(instance => 
  `- ${instance.instanceId} (${instance.provider}): ₹${instance.costINR}/month, CPU: ${instance.cpu}%, Memory: ${instance.memory}%`
).join('\n')}

Time Range: ${metricsData.timeRange}

Please provide 4-6 specific, actionable optimization suggestions. For each suggestion, respond in this exact JSON format:

[
  {
    "type": "cost|performance|security|efficiency",
    "title": "Brief suggestion title",
    "description": "Detailed explanation of the optimization",
    "impact": "high|medium|low",
    "potentialSavings": 5000,
    "action": "Specific action to take",
    "provider": "aws|gcp|azure (optional)",
    "instanceId": "instance-id (optional)"
  }
]

Focus on:
1. Right-sizing overprovisioned instances (CPU < 30% consistently)
2. Identifying idle or underutilized resources
3. Suggesting reserved instances for steady workloads
4. Cross-provider cost optimization opportunities
5. Network optimization for high traffic instances
6. Scheduling optimizations for non-critical workloads

Respond with ONLY the JSON array, no additional text.
`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Parse the JSON response
    const suggestions: OptimizationSuggestion[] = JSON.parse(text);
    
    // Validate and sanitize the suggestions
    return suggestions.filter(suggestion => 
      suggestion.type && 
      suggestion.title && 
      suggestion.description && 
      suggestion.impact &&
      typeof suggestion.potentialSavings === 'number' &&
      suggestion.action
    ).slice(0, 6); // Limit to 6 suggestions
    
  } catch (error) {
    console.error('❌ Gemini AI suggestion generation failed:', error);
    return generateFallbackSuggestions(metricsData);
  }
}

function generateFallbackSuggestions(metricsData: CloudMetricsData): OptimizationSuggestion[] {
  // Fallback suggestions based on metrics analysis
  const fallbackSuggestions: OptimizationSuggestion[] = [];
    
    if (metricsData.avgCpuUsage < 30) {
      fallbackSuggestions.push({
        type: 'cost',
        title: 'Right-size Underutilized Instances',
        description: `Your average CPU usage is ${metricsData.avgCpuUsage.toFixed(1)}%, indicating potential over-provisioning. Consider downsizing instance types to reduce costs.`,
        impact: 'high',
        potentialSavings: Math.round(metricsData.totalCostINR * 0.25),
        action: 'Review and downsize instance types for low-utilization workloads'
      });
    }
    
    if (metricsData.avgMemoryUsage < 40) {
      fallbackSuggestions.push({
        type: 'cost',
        title: 'Optimize Memory Allocation',
        description: `Memory usage is at ${metricsData.avgMemoryUsage.toFixed(1)}%, suggesting memory over-allocation. Right-sizing can reduce costs significantly.`,
        impact: 'medium',
        potentialSavings: Math.round(metricsData.totalCostINR * 0.15),
        action: 'Analyze memory requirements and choose memory-optimized instances'
      });
    }
    
    // Add more fallback suggestions based on cost distribution
    const highestCostProvider = Object.entries(metricsData.providerCosts)
      .sort(([,a], [,b]) => b - a)[0];
    
    if (highestCostProvider && highestCostProvider[1] > metricsData.totalCostINR * 0.5) {
      fallbackSuggestions.push({
        type: 'cost',
        title: 'Multi-Cloud Cost Distribution',
        description: `${highestCostProvider[0].toUpperCase()} accounts for ${((highestCostProvider[1] / metricsData.totalCostINR) * 100).toFixed(1)}% of your total costs. Consider distributing workloads across providers for better pricing.`,
        impact: 'medium',
        potentialSavings: Math.round(highestCostProvider[1] * 0.2),
        action: 'Evaluate workload distribution across multiple cloud providers',
        provider: highestCostProvider[0] as 'aws' | 'gcp' | 'azure'
      });
    }
    
  return fallbackSuggestions;
}

export async function testGeminiConnection(): Promise<boolean> {
  const isDevelopment = process.env.NODE_ENV === 'development';
  const useMockData = process.env.USE_MOCK_DATA === 'true';
  
  if (!model || !apiKey) {
    console.log('⚠️ Gemini API key not configured');
    return isDevelopment || useMockData; // Return true in dev/mock mode
  }
  
  try {
    console.log('🧪 Testing Gemini connection...');
    const result = await model.generateContent('Hello, respond with just "OK" if you can hear me.');
    const response = await result.response;
    const text = response.text();
    const isOk = text.trim().toLowerCase().includes('ok');
    console.log('✅ Gemini connection test result:', isOk, 'Response:', text.slice(0, 50));
    return isOk;
  } catch (error) {
    console.error('❌ Gemini connection test failed:', error);
    return isDevelopment || useMockData; // Return true in dev/mock mode
  }
}