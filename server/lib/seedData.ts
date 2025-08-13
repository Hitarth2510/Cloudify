import { supabase, CloudMetric } from './supabase.js';

// Provider configurations with realistic instance types and pricing
const PROVIDERS = {
  aws: {
    instances: [
      { id: 'i-0e4acfa45d3f82bc', type: 't3.medium', cpu_cores: 2, memory_gb: 4, cost_per_hour: 0.0416 },
      { id: 'i-0f8b2c4e5a9d6e1f', type: 'm5.large', cpu_cores: 2, memory_gb: 8, cost_per_hour: 0.096 },
      { id: 'i-0a3b5c8d2e4f7g9h', type: 'c5.xlarge', cpu_cores: 4, memory_gb: 8, cost_per_hour: 0.17 },
    ]
  },
  gcp: {
    instances: [
      { id: 'gcp-vm-34f2e8a9', type: 'e2-medium', cpu_cores: 1, memory_gb: 4, cost_per_hour: 0.0335 },
      { id: 'gcp-vm-7b1d5c8f', type: 'n2-standard-2', cpu_cores: 2, memory_gb: 8, cost_per_hour: 0.0971 },
      { id: 'gcp-vm-9e2a4f6d', type: 'c2-standard-4', cpu_cores: 4, memory_gb: 16, cost_per_hour: 0.1992 },
    ]
  },
  azure: {
    instances: [
      { id: 'az-vm-44d9c7b2', type: 'Standard_B2s', cpu_cores: 2, memory_gb: 4, cost_per_hour: 0.0416 },
      { id: 'az-vm-88a3f1e6', type: 'Standard_D2s_v3', cpu_cores: 2, memory_gb: 8, cost_per_hour: 0.096 },
      { id: 'az-vm-cc5e9d4a', type: 'Standard_F4s_v2', cpu_cores: 4, memory_gb: 8, cost_per_hour: 0.169 },
    ]
  }
} as const;

// Generate deterministic but realistic metrics
function generateMetricValue(
  baseValue: number, 
  variation: number, 
  time: number, 
  seed: number
): number {
  const phase = (time / 60000) + seed; // Convert ms to minutes and add seed
  const wave = Math.sin(phase * 0.1) * variation;
  const noise = (Math.sin(phase * 1.7 + seed) + Math.sin(phase * 2.3 + seed * 2)) * variation * 0.3;
  return Math.max(0, Math.min(100, baseValue + wave + noise));
}

function generateCostMetric(
  hourlyRate: number,
  cpuPercent: number,
  time: number,
  intervalMs: number = 10000
): number {
  // Calculate cost for this interval based on CPU usage
  const utilizationMultiplier = 0.5 + (cpuPercent / 100) * 0.5; // 50-100% of base cost based on usage
  const intervalHours = intervalMs / (1000 * 60 * 60);
  return hourlyRate * utilizationMultiplier * intervalHours;
}

// Generate realistic network metrics
function generateNetworkMetric(
  cpuPercent: number,
  time: number,
  seed: number,
  isInbound: boolean = true
): number {
  const baseTraffic = isInbound ? 50 : 30; // MB/s base
  const cpuFactor = cpuPercent / 100;
  const timeFactor = Math.sin((time / 120000) + seed) * 0.3; // 2-minute cycles
  return Math.max(0, baseTraffic * (0.5 + cpuFactor * 0.5 + timeFactor));
}

export async function seedCloudMetrics(durationHours: number = 2) {
  console.log(`🌱 Seeding ${durationHours} hours of cloud metrics data...`);
  
  const endTime = Date.now();
  const startTime = endTime - (durationHours * 60 * 60 * 1000);
  const interval = 10000; // 10 seconds
  
  const metrics: Omit<CloudMetric, 'id'>[] = [];
  
  // Generate data for each provider and instance
  Object.entries(PROVIDERS).forEach(([provider, config]) => {
    config.instances.forEach((instance, instanceIndex) => {
      const seed = instanceIndex + (provider === 'aws' ? 0 : provider === 'gcp' ? 10 : 20);
      
      for (let time = startTime; time <= endTime; time += interval) {
        const cpu = generateMetricValue(40, 30, time, seed);
        const memory = generateMetricValue(60, 25, time, seed + 1);
        const networkIn = generateNetworkMetric(cpu, time, seed + 2, true);
        const networkOut = generateNetworkMetric(cpu, time, seed + 3, false);
        const cost = generateCostMetric(instance.cost_per_hour, cpu, time, interval);
        
        // Determine state based on time patterns (some instances stop/start)
        let state: CloudMetric['state'] = 'running';
        if (instanceIndex === 2 && Math.sin(time / 600000) < -0.7) {
          state = 'stopped'; // Every 10 minutes, instance 2 might be stopped
        }
        
        metrics.push({
          timestamp: new Date(time).toISOString(),
          provider: provider as CloudMetric['provider'],
          instance_id: instance.id,
          cpu,
          memory,
          network_in: networkIn,
          network_out: networkOut,
          cost_usd: cost,
          state
        });
      }
    });
  });
  
  console.log(`📊 Generated ${metrics.length} metric points`);
  
  // Insert in batches to avoid hitting Supabase limits
  const batchSize = 1000;
  let inserted = 0;
  
  for (let i = 0; i < metrics.length; i += batchSize) {
    const batch = metrics.slice(i, i + batchSize);
    
    const { error } = await supabase
      .from('cloud_metrics')
      .insert(batch);
    
    if (error) {
      console.error(`❌ Failed to insert batch ${Math.floor(i/batchSize) + 1}:`, error.message);
      throw error;
    }
    
    inserted += batch.length;
    console.log(`✅ Inserted ${inserted}/${metrics.length} metrics`);
  }
  
  console.log('🎉 Cloud metrics seeding complete!');
  return metrics.length;
}

// Clean old metrics (keep only last 24 hours)
export async function cleanOldMetrics() {
  const cutoffTime = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  
  const { error } = await supabase
    .from('cloud_metrics')
    .delete()
    .lt('timestamp', cutoffTime);
  
  if (error) {
    console.error('❌ Failed to clean old metrics:', error.message);
  } else {
    console.log('🧹 Cleaned old metrics');
  }
}