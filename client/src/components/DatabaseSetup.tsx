import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Database, RefreshCw, CheckCircle, AlertCircle, Zap } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface DatabaseStatus {
  connected: boolean;
  recordCount?: number;
  latestTimestamp?: string;
  needsSeeding?: boolean;
  error?: string;
}

interface DatabaseSetupProps {
  onStatusChange?: (status: DatabaseStatus) => void;
}

export function DatabaseSetup({ onStatusChange }: DatabaseSetupProps) {
  const [status, setStatus] = useState<DatabaseStatus>({ connected: false });
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const { toast } = useToast();

  const checkDatabaseStatus = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/db/status');
      const data = await response.json();
      setStatus(data);
      onStatusChange?.(data);
    } catch (error) {
      console.error('Failed to check database status:', error);
      setStatus({ 
        connected: false, 
        error: 'Failed to check database status' 
      });
    } finally {
      setLoading(false);
    }
  };

  const seedDatabase = async () => {
    setSeeding(true);
    try {
      const response = await fetch('/api/db/seed', { method: 'POST' });
      const data = await response.json();
      
      if (response.ok) {
        toast({
          title: "Database Seeded Successfully",
          description: `Added ${data.records} metric records`,
        });
        
        // Refresh status after seeding
        await checkDatabaseStatus();
      } else {
        throw new Error(data.message || 'Seeding failed');
      }
    } catch (error: any) {
      console.error('Seeding failed:', error);
      toast({
        title: "Seeding Failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setSeeding(false);
    }
  };

  useEffect(() => {
    checkDatabaseStatus();
  }, []);

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="h-5 w-5" />
          Supabase Database Status
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {status.connected ? (
              <Badge variant="default" className="bg-green-500">
                <CheckCircle className="h-3 w-3 mr-1" />
                Connected
              </Badge>
            ) : (
              <Badge variant="destructive">
                <AlertCircle className="h-3 w-3 mr-1" />
                Disconnected
              </Badge>
            )}
            
            {status.recordCount !== undefined && (
              <Badge variant="secondary">
                {status.recordCount.toLocaleString()} records
              </Badge>
            )}
          </div>
          
          <Button
            variant="outline"
            size="sm"
            onClick={checkDatabaseStatus}
            disabled={loading}
          >
            {loading ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            Refresh
          </Button>
        </div>

        {status.error && (
          <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-sm text-red-700 dark:text-red-400 mb-2">
              {status.error}
            </p>
            {status.error.includes("table 'public.cloud_metrics'") && (
              <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded">
                <p className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-2">
                  Table Setup Required
                </p>
                <p className="text-sm text-blue-700 dark:text-blue-300 mb-3">
                  Run this SQL in your Supabase SQL Editor to create the required table:
                </p>
                <pre className="text-xs bg-white dark:bg-gray-800 p-3 rounded border overflow-x-auto">
{`CREATE TABLE cloud_metrics (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  timestamp TIMESTAMPTZ NOT NULL,
  provider TEXT NOT NULL CHECK (provider IN ('aws', 'gcp', 'azure')),
  instance_id TEXT NOT NULL,
  cpu FLOAT8 NOT NULL CHECK (cpu >= 0 AND cpu <= 100),
  memory FLOAT8 NOT NULL CHECK (memory >= 0 AND memory <= 100),
  network_in FLOAT8 NOT NULL CHECK (network_in >= 0),
  network_out FLOAT8 NOT NULL CHECK (network_out >= 0),
  cost_usd FLOAT8 NOT NULL CHECK (cost_usd >= 0),
  state TEXT NOT NULL CHECK (state IN ('running', 'stopped', 'terminated'))
);

CREATE INDEX idx_cloud_metrics_timestamp ON cloud_metrics (timestamp DESC);
ALTER TABLE cloud_metrics ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all operations" ON cloud_metrics FOR ALL USING (true);`}
                </pre>
              </div>
            )}
          </div>
        )}

        {status.connected && (
          <div className="space-y-2 text-sm text-muted-foreground">
            {status.latestTimestamp && (
              <p>Latest data: {formatTimestamp(status.latestTimestamp)}</p>
            )}
            
            {status.needsSeeding && (
              <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                <p className="text-sm text-yellow-700 dark:text-yellow-400 mb-2">
                  Database is empty. Seed with realistic cloud metrics data to enable real-time streaming.
                </p>
                <Button
                  onClick={seedDatabase}
                  disabled={seeding}
                  size="sm"
                  className="gap-2"
                >
                  {seeding ? (
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  ) : (
                    <Zap className="h-4 w-4" />
                  )}
                  {seeding ? 'Seeding...' : 'Seed Database'}
                </Button>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}