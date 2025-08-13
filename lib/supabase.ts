import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Check if we're in mock mode (when env vars are placeholder values, missing, or explicitly set)
const isValidUrl = supabaseUrl && 
  !supabaseUrl.includes('your_supabase_url') && 
  !supabaseUrl.includes('mock-supabase') && 
  supabaseUrl.startsWith('https://') && 
  supabaseUrl.includes('supabase.co');

const isValidKey = supabaseKey && 
  !supabaseKey.includes('your_supabase_key') && 
  !supabaseKey.includes('mock_') && 
  supabaseKey.length > 40;

export const IS_MOCK_MODE = !isValidUrl || !isValidKey || process.env.USE_MOCK_DATA === 'true';

// Create a mock client for development or use real client
export const supabase = IS_MOCK_MODE 
  ? null // We'll handle mock data in each API route
  : createClient(supabaseUrl!, supabaseKey!);

// Database types
export interface User {
  id: string;
  name: string;
  email: string;
  company?: string;
  role: 'devops' | 'finance' | 'admin';
  twofa_enabled: boolean;
  created_at: string;
}

export interface CloudConnection {
  id: string;
  user_id: string;
  provider: 'aws' | 'gcp' | 'azure';
  api_key_masked: string;
  sandbox: boolean;
  connected_at: string;
}

export interface Resource {
  id: string;
  user_id: string;
  provider: 'aws' | 'gcp' | 'azure';
  instance_id: string;
  instance_type: string;
  region: string;
  state: 'running' | 'stopped' | 'terminated';
  hourly_inr: number;
  created_at: string;
}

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

export interface AISuggestion {
  id: string;
  user_id: string;
  time_range: string;
  context_hash: string;
  suggestions: any[];
  created_at: string;
}

export interface ActionLog {
  id: string;
  user_id: string;
  action_type: 'stop' | 'terminate' | 'downsize';
  provider?: 'aws' | 'gcp' | 'azure';
  instance_id: string;
  previous_type?: string;
  new_type?: string;
  otp_verified: boolean;
  requested_at: string;
  executed_at?: string;
}
