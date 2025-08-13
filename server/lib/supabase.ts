import { createClient } from '@supabase/supabase-js';

// Get environment variables with fallbacks for development
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

// In development mode, allow mock data if Supabase credentials are not provided
const isDevelopment = process.env.NODE_ENV === 'development';
const useMockData = process.env.USE_MOCK_DATA === 'true';
const hasValidSupabaseCredentials = supabaseUrl && supabaseAnonKey && 
                                  !supabaseUrl.includes('your_supabase_url_here') && 
                                  !supabaseAnonKey.includes('your_supabase_anon_key_here');
export const isSupabaseMock = isDevelopment && (useMockData || !hasValidSupabaseCredentials);

let supabase: any;

type SupabaseResponse<T> = Promise<{ data: T | null; error: { message: string } | null }>;

if (!hasValidSupabaseCredentials) {
  if (isDevelopment || useMockData) {
    console.warn('⚠️  Supabase credentials not found or invalid. Running in mock mode for development.');
    // Create a mock client for development with basic query chaining
    const mockDb: { users: any[]; cloud_metrics: any[] } = {
      users: [
        {
          id: 'demo-user-1',
          name: 'Ravi Sharma',
          email: 'ravi.sharma@example.com',
          password_hash: '$2b$12$Cjgbw5f8z9b2e1b2c3d4eO3K6m4m1Kx4iM3J7WjVwJ3X8Yb0LwZQK',
          // not a real hash of password123; login will be bypassed in routes if mocking
          company: 'TechCorp India',
          role: 'devops',
          created_at: new Date().toISOString(),
        },
      ],
      cloud_metrics: [],
    };

    type Query<T> = {
      select: (fields?: string, _options?: any) => Query<T> & SupabaseResponse<T[]>;
      insert: (payload: any) => SupabaseResponse<T[]>;
      update: (_payload: any) => Query<T> & SupabaseResponse<T[]>;
      delete: () => Query<T> & SupabaseResponse<T[]>;
      eq: (field: string, value: any) => Query<T> & SupabaseResponse<T[]>;
      gte: (field: string, value: any) => Query<T> & SupabaseResponse<T[]>;
      lt: (field: string, value: any) => Query<T> & SupabaseResponse<T[]>;
      order: (_field: string, _opts?: any) => Query<T> & SupabaseResponse<T[]>;
      limit: (_n: number) => Query<T> & SupabaseResponse<T[]>;
      single: () => SupabaseResponse<T>;
    };

    const makeQuery = <T>(table: keyof typeof mockDb): Query<T> => {
      let rows: any[] = mockDb[table] as any[];
      let _single = false;
      const api: any = {
        select: (_fields?: string, _options?: any) => api,
        insert: async (payload: any) => {
          const arr = Array.isArray(payload) ? payload : [payload];
          (mockDb[table] as any[]).push(...arr.map((r) => ({ ...r, id: r.id || `${table}-${Date.now()}` })));
          return { data: arr as any, error: null };
        },
        update: (_payload: any) => api,
        delete: () => api,
        eq: (field: string, value: any) => {
          rows = rows.filter((r) => r[field] === value);
          return api;
        },
        gte: (field: string, value: any) => {
          rows = rows.filter((r) => r[field] >= value);
          return api;
        },
        lt: (field: string, value: any) => {
          rows = rows.filter((r) => r[field] < value);
          return api;
        },
        order: (_field: string, _opts?: any) => api,
        limit: (_n: number) => api,
        single: async () => ({ data: rows[0] ?? null, error: null }),
        then: undefined,
      };
      // When awaited directly after a chain without .single(), return array
      const promiseLike = new Proxy(api, {
        get(target, prop) {
          if (prop === 'then') {
            return (resolve: any) => resolve({ data: rows as any, error: null });
          }
          return (target as any)[prop];
        },
      });
      return promiseLike as unknown as Query<T>;
    };

    supabase = {
      from: (table: keyof typeof mockDb) => makeQuery<any>(table),
      auth: {
        signUp: async () => ({ data: null, error: null }),
        signInWithPassword: async () => ({ data: null, error: null }),
        signOut: async () => ({ data: null, error: null }),
        getUser: async () => ({ data: null, error: null }),
      },
    };
  } else {
    console.error('❌ Missing Supabase environment variables:');
    console.error('SUPABASE_URL:', supabaseUrl ? '✅ Set' : '❌ Missing');
    console.error('SUPABASE_ANON_KEY:', supabaseAnonKey ? '✅ Set' : '❌ Missing');
    throw new Error('Supabase environment variables are required. Please check your secrets configuration.');
  }
} else {
  // Create Supabase client
  supabase = createClient(supabaseUrl, supabaseAnonKey);
  console.log('✅ Supabase client initialized');
}

export { supabase };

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