import { createClient } from '@supabase/supabase-js';

// Get environment variables with fallbacks for development
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing Supabase environment variables:');
  console.error('SUPABASE_URL:', supabaseUrl ? '✅ Set' : '❌ Missing');
  console.error('SUPABASE_ANON_KEY:', supabaseAnonKey ? '✅ Set' : '❌ Missing');
  throw new Error('Supabase environment variables are required. Please check your secrets configuration.');
}

// Create Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types for cloud metrics (updated for real schema)
export interface CloudMetric {
  id: string;
  user_id: string;
  timestamp: string;
  provider: 'aws' | 'gcp' | 'azure';
  instance_id: string;
  cpu: number;
  memory: number;
  network_in: number;
  network_out: number;
  cost_inr: number;
  state: 'running' | 'stopped' | 'terminated';
}

export interface User {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  company?: string;
  role: 'devops' | 'finance' | 'admin';
  created_at: string;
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