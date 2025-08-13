import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

// Check if we have valid Supabase credentials
const isValidUrl = supabaseUrl && 
  !supabaseUrl.includes('mock') && 
  supabaseUrl.startsWith('https://') && 
  supabaseUrl.includes('supabase.co');

const isValidKey = supabaseKey && 
  !supabaseKey.includes('mock') && 
  supabaseKey.length > 40;

export const hasValidSupabaseConfig = isValidUrl && isValidKey;
export const USE_SUPABASE_REALTIME = hasValidSupabaseConfig && process.env.USE_MOCK_DATA !== 'true';

// Create Supabase client for real-time subscriptions (client-side)
export const supabaseClient = hasValidSupabaseConfig 
  ? createClient(supabaseUrl!, supabaseKey!)
  : null;

// Database types for real-time updates
export interface RealtimeCloudMetric {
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
  created_at: string;
}

export interface RealtimeResource {
  id: string;
  provider: 'aws' | 'gcp' | 'azure';
  instance_id: string;
  name: string;
  instance_type: string;
  region: string;
  state: 'running' | 'stopped' | 'terminated';
  hourly_usd: number;
  created_at: string;
}

// Helper to set up real-time subscription for cloud metrics
export function subscribeToCloudMetrics(callback: (payload: any) => void) {
  if (!supabaseClient) {
    console.log('📡 Supabase client not available, skipping real-time subscription');
    return null;
  }

  console.log('📡 Setting up real-time subscription for cloud_metrics');
  
  const subscription = supabaseClient
    .channel('cloud_metrics_realtime')
    .on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'cloud_metrics'
    }, (payload) => {
      console.log('📊 Real-time metric update:', payload);
      callback(payload);
    })
    .subscribe((status) => {
      console.log('📡 Subscription status:', status);
    });

  return subscription;
}

// Helper to set up real-time subscription for resources
export function subscribeToResources(callback: (payload: any) => void) {
  if (!supabaseClient) {
    console.log('📡 Supabase client not available, skipping resource subscription');
    return null;
  }

  console.log('📡 Setting up real-time subscription for resources');
  
  const subscription = supabaseClient
    .channel('resources_realtime')
    .on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'resources'
    }, (payload) => {
      console.log('🏗️ Real-time resource update:', payload);
      callback(payload);
    })
    .subscribe((status) => {
      console.log('📡 Resource subscription status:', status);
    });

  return subscription;
}

// Convert USD to INR (approximate rate)
export const USD_TO_INR_RATE = 83.5;

export function convertUsdToInr(usdAmount: number): number {
  return usdAmount * USD_TO_INR_RATE;
}

export function formatCurrencyINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
