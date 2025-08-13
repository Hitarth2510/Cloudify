-- CloudPilot AI Database Schema Migrations
-- Run these commands in your Supabase SQL Editor

-- 1. Create cloud_connections table
CREATE TABLE IF NOT EXISTS cloud_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider TEXT NOT NULL CHECK (provider IN ('aws','gcp','azure')),
  api_key_masked TEXT NOT NULL,
  connected_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  sandbox BOOLEAN NOT NULL DEFAULT TRUE
);
CREATE INDEX IF NOT EXISTS idx_cloud_connections_user ON cloud_connections(user_id);

-- 2. Create ai_suggestions table
CREATE TABLE IF NOT EXISTS ai_suggestions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  time_range tstzrange NOT NULL,
  context_hash TEXT NOT NULL,
  suggestions JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_ai_suggestions_user ON ai_suggestions(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_suggestions_timerange ON ai_suggestions USING GIST (time_range);

-- 3. Create alerts table
CREATE TABLE IF NOT EXISTS alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('cpu_spike','idle','overprovision')),
  message TEXT NOT NULL,
  detected_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ,
  action JSONB
);
CREATE INDEX IF NOT EXISTS idx_alerts_user ON alerts(user_id);
CREATE INDEX IF NOT EXISTS idx_alerts_detected_at ON alerts(detected_at);

-- 4. Update cloud_metrics table to use INR consistently and realistic instance IDs
-- Add a helper function to generate realistic instance IDs
CREATE OR REPLACE FUNCTION generate_instance_id(provider_name TEXT) 
RETURNS TEXT AS $$
BEGIN
  CASE provider_name
    WHEN 'aws' THEN
      RETURN 'i-' || substr(md5(random()::text), 1, 17);
    WHEN 'gcp' THEN  
      RETURN 'gcp-vm-' || substr(md5(random()::text), 1, 8);
    WHEN 'azure' THEN
      RETURN 'az-vm-' || substr(md5(random()::text), 1, 8);
    ELSE
      RETURN 'instance-' || substr(md5(random()::text), 1, 8);
  END CASE;
END;
$$ LANGUAGE plpgsql;

-- 5. Insert sample cloud connections for existing users (sandbox mode)
INSERT INTO cloud_connections (user_id, provider, api_key_masked, sandbox)
SELECT 
  u.id,
  'aws',
  'AKIA••••••••••••••7H2Q',
  true
FROM users u
WHERE NOT EXISTS (
  SELECT 1 FROM cloud_connections cc 
  WHERE cc.user_id = u.id AND cc.provider = 'aws'
);

INSERT INTO cloud_connections (user_id, provider, api_key_masked, sandbox)
SELECT 
  u.id,
  'gcp',
  'AIza••••••••••••••••••8K',
  true  
FROM users u
WHERE NOT EXISTS (
  SELECT 1 FROM cloud_connections cc 
  WHERE cc.user_id = u.id AND cc.provider = 'gcp'
);

INSERT INTO cloud_connections (user_id, provider, api_key_masked, sandbox)
SELECT 
  u.id,
  'azure', 
  'xxxxxxxx-xxxx-xxxx-xxxx-••••••••••••',
  true
FROM users u
WHERE NOT EXISTS (
  SELECT 1 FROM cloud_connections cc 
  WHERE cc.user_id = u.id AND cc.provider = 'azure'
);

-- 6. Add RLS policies for new tables
ALTER TABLE cloud_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_suggestions ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;

-- Users can only see their own data
CREATE POLICY "Users can view own cloud connections" ON cloud_connections
  FOR SELECT USING (auth.uid()::text = user_id);

CREATE POLICY "Users can insert own cloud connections" ON cloud_connections
  FOR INSERT WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "Users can update own cloud connections" ON cloud_connections
  FOR UPDATE USING (auth.uid()::text = user_id);

CREATE POLICY "Users can delete own cloud connections" ON cloud_connections
  FOR DELETE USING (auth.uid()::text = user_id);

CREATE POLICY "Users can view own ai suggestions" ON ai_suggestions
  FOR SELECT USING (auth.uid()::text = user_id);

CREATE POLICY "Users can insert own ai suggestions" ON ai_suggestions
  FOR INSERT WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "Users can view own alerts" ON alerts
  FOR SELECT USING (auth.uid()::text = user_id);

CREATE POLICY "Users can insert own alerts" ON alerts
  FOR INSERT WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "Users can update own alerts" ON alerts
  FOR UPDATE USING (auth.uid()::text = user_id);