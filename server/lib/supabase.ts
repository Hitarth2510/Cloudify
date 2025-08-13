import { createClient } from '@supabase/supabase-js';

// Create Supabase client
export const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
);

// Database types for cloud metrics
export interface CloudMetric {
  id: string;
  timestamp: string;
  provider: 'aws' | 'gcp' | 'azure';
  instance_id: string;
  cpu: number;
  memory: number;
  network_in: number;
  network_out: number;
  cost_usd: number;
  state: 'running' | 'stopped' | 'terminated';
}

// Helper function to ensure cloud_metrics table exists
export async function ensureCloudMetricsTable() {
  // The table should be created manually in Supabase Dashboard or via SQL
  // This function just validates the connection
  try {
    const { data, error } = await supabase
      .from('cloud_metrics')
      .select('count', { count: 'exact', head: true })
      .limit(1);
    
    if (error) {
      console.error('❌ Supabase table check failed:', error.message);
      return false;
    }
    
    console.log('✅ Connected to Supabase cloud_metrics table');
    return true;
  } catch (err) {
    console.error('❌ Supabase connection failed:', err);
    return false;
  }
}