import { supabase } from './supabase';

// Demo resources to seed into Supabase
const DEMO_RESOURCES = [
  {
    provider: 'aws',
    instance_id: 'i-0e4acfa45d3b8c1a2',
    name: 'Web Server Production',
    instance_type: 't3.medium',
    region: 'ap-south-1',
    state: 'running',
    hourly_usd: 0.15
  },
  {
    provider: 'aws',
    instance_id: 'i-07f8b9e2a1c4d5e6f',
    name: 'Backend API Server',
    instance_type: 'm5.large', 
    region: 'ap-south-1',
    state: 'running',
    hourly_usd: 0.33
  },
  {
    provider: 'gcp',
    instance_id: 'gcp-vm-34f2a8b1',
    name: 'Analytics Engine',
    instance_type: 'n1-standard-2',
    region: 'asia-south1',
    state: 'running',
    hourly_usd: 0.22
  },
  {
    provider: 'gcp',
    instance_id: 'gcp-vm-98c3d4e5',
    name: 'Data Processing',
    instance_type: 'n1-standard-4',
    region: 'asia-south1',
    state: 'stopped',
    hourly_usd: 0.44
  },
  {
    provider: 'azure',
    instance_id: 'az-vm-44d9c7b2',
    name: 'Database Server',
    instance_type: 'Standard_D2s_v3',
    region: 'Central India',
    state: 'running',
    hourly_usd: 0.27
  },
  {
    provider: 'azure',
    instance_id: 'az-vm-f7e8a9b0',
    name: 'Backup Storage',
    instance_type: 'Standard_B2s',
    region: 'Central India',
    state: 'stopped',
    hourly_usd: 0.18
  }
];

// Generate realistic cloud metrics
function generateMetrics(resources: any[], count: number = 50): any[] {
  const metrics: any[] = [];
  const now = Date.now();

  for (let i = 0; i < count; i++) {
    const timestampOffset = (count - i) * 60000; // 1 minute intervals
    const timestamp = new Date(now - timestampOffset).toISOString();

    resources.forEach(resource => {
      if (resource.state === 'running') {
        // Generate realistic metrics with some variance
        const baseTime = now - timestampOffset;
        const timePattern = Math.sin(baseTime / 600000) * 0.3; // 10 minute cycles
        
        metrics.push({
          timestamp,
          provider: resource.provider,
          instance_id: resource.instance_id,
          cpu: Math.max(5, Math.min(95, 
            35 + Math.sin(baseTime / 300000) * 25 + timePattern * 15 + (Math.random() - 0.5) * 10
          )),
          memory: Math.max(10, Math.min(90,
            55 + Math.cos(baseTime / 400000) * 20 + timePattern * 10 + (Math.random() - 0.5) * 8
          )),
          network_in: Math.max(0,
            40 + Math.sin(baseTime / 200000) * 30 + (Math.random() - 0.5) * 20
          ),
          network_out: Math.max(0,
            25 + Math.cos(baseTime / 250000) * 25 + (Math.random() - 0.5) * 15
          ),
          cost_usd: resource.hourly_usd / 60, // Convert hourly to per-minute
          state: resource.state
        });
      }
    });
  }

  return metrics;
}

// Seed data into Supabase
export async function seedSupabaseData() {
  try {
    console.log('🌱 Starting Supabase data seeding...');

    // Clear existing data
    console.log('🧹 Cleaning existing data...');
    await supabase?.from('cloud_metrics').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase?.from('resources').delete().neq('id', '00000000-0000-0000-0000-000000000000');

    // Insert demo resources
    console.log('🏗️ Inserting demo resources...');
    const resourcesResult = await supabase
      ?.from('resources')
      .insert(DEMO_RESOURCES)
      .select();

    if (resourcesResult?.error) {
      throw resourcesResult.error;
    }

    console.log(`✅ Inserted ${resourcesResult?.data?.length || 0} resources`);

    // Generate and insert metrics
    console.log('📊 Generating metrics data...');
    const metricsToInsert = generateMetrics(DEMO_RESOURCES, 60); // Last hour of data

    // Insert metrics in batches to avoid rate limits
    const batchSize = 100;
    for (let i = 0; i < metricsToInsert.length; i += batchSize) {
      const batch = metricsToInsert.slice(i, i + batchSize);
      
      const metricsResult = await supabase
        ?.from('cloud_metrics')
        .insert(batch);

      if (metricsResult?.error) {
        throw metricsResult.error;
      }

      console.log(`📈 Inserted batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(metricsToInsert.length / batchSize)}`);
    }

    console.log('🎉 Supabase seeding completed successfully!');
    return { success: true, message: 'Data seeded successfully' };

  } catch (error: any) {
    console.error('❌ Supabase seeding failed:', error);
    return { success: false, error: error?.message || 'Unknown error' };
  }
}

// Start real-time metric generation
export async function startRealtimeMetricGeneration() {
  if (!supabase) {
    console.log('⚠️ Supabase not available, skipping real-time generation');
    return;
  }

  console.log('🚀 Starting real-time metric generation...');

  setInterval(async () => {
    try {
      // Get current running resources
      const resourcesResult = await supabase!
        .from('resources')
        .select('*')
        .eq('state', 'running');

      if (resourcesResult.error || !resourcesResult.data?.length) {
        return;
      }

      // Generate new metrics for running resources
      const newMetrics = generateMetrics(resourcesResult.data, 1);
      
      if (newMetrics.length > 0) {
        const insertResult = await supabase!
          .from('cloud_metrics')
          .insert(newMetrics);

        if (!insertResult.error) {
          console.log('📊 Generated real-time metrics for', newMetrics.length, 'instances');
        }
      }

      // Clean up old metrics (keep last 2 hours)
      const cutoffTime = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
      await supabase!
        .from('cloud_metrics')
        .delete()
        .lt('timestamp', cutoffTime);

    } catch (error) {
      console.error('❌ Real-time generation error:', error);
    }
  }, 30000); // Generate new metrics every 30 seconds
}

// Create a demo user for testing
export async function createDemoUser() {
  try {
    const demoUser = {
      name: 'Demo User',
      email: 'demo@cloudify.ai',
      password_hash: '$2b$12$mock.hash.for.demo.user.only',
      company: 'Cloudify Demo',
      role: 'devops'
    };

    const userResult = await supabase
      ?.from('users')
      .upsert(demoUser, { onConflict: 'email' })
      .select()
      .single();

    if (userResult?.error) {
      throw userResult.error;
    }

    console.log('👤 Demo user created/updated:', userResult?.data);
    return userResult?.data;

  } catch (error) {
    console.error('❌ Demo user creation failed:', error);
    throw error;
  }
}
