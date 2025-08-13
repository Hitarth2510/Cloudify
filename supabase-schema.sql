-- Cloud metrics table for real-time streaming dashboard
-- Run this in your Supabase SQL Editor

CREATE TABLE IF NOT EXISTS cloud_metrics (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    timestamp TIMESTAMPTZ NOT NULL,
    provider TEXT NOT NULL CHECK (provider IN ('aws', 'gcp', 'azure')),
    instance_id TEXT NOT NULL,
    cpu FLOAT8 NOT NULL CHECK (cpu >= 0 AND cpu <= 100),
    memory FLOAT8 NOT NULL CHECK (memory >= 0 AND memory <= 100),
    network_in FLOAT8 NOT NULL CHECK (network_in >= 0),
    network_out FLOAT8 NOT NULL CHECK (network_out >= 0),
    cost_usd FLOAT8 NOT NULL CHECK (cost_usd >= 0),
    state TEXT NOT NULL CHECK (state IN ('running', 'stopped', 'terminated')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for efficient querying
CREATE INDEX IF NOT EXISTS idx_cloud_metrics_timestamp ON cloud_metrics (timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_cloud_metrics_provider ON cloud_metrics (provider);
CREATE INDEX IF NOT EXISTS idx_cloud_metrics_instance ON cloud_metrics (instance_id);
CREATE INDEX IF NOT EXISTS idx_cloud_metrics_state ON cloud_metrics (state);

-- Enable Row Level Security (RLS)
ALTER TABLE cloud_metrics ENABLE ROW LEVEL SECURITY;

-- Create a policy that allows all operations for now (adjust as needed)
CREATE POLICY "Allow all operations on cloud_metrics" ON cloud_metrics
    FOR ALL USING (true) WITH CHECK (true);

-- Grant permissions to anon and authenticated users
GRANT ALL ON cloud_metrics TO anon, authenticated;

-- Users table for authentication
CREATE TABLE IF NOT EXISTS users (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    company TEXT,
    role TEXT NOT NULL CHECK (role IN ('devops', 'finance', 'admin')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for efficient querying
CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users (role);

-- Enable Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Create a policy that allows all operations for now (adjust as needed)
CREATE POLICY "Allow all operations on users" ON users
    FOR ALL USING (true) WITH CHECK (true);

-- Grant permissions to anon and authenticated users
GRANT ALL ON users TO anon, authenticated;