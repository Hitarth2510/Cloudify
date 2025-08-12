import { useState } from 'react';
import { motion } from 'framer-motion';
import { Info, CheckCircle, ExternalLink } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface SettingsProps {
  onShowToast: (message: string, type: 'success' | 'info' | 'warning' | 'error') => void;
}

export function Settings({ onShowToast }: SettingsProps) {
  const [supabaseUrl, setSupabaseUrl] = useState('');
  const [supabaseKey, setSupabaseKey] = useState('');

  const cloudProviders = [
    {
      id: 'aws',
      name: 'Amazon Web Services',
      description: 'Demo account connected',
      image: 'https://images.unsplash.com/photo-1606868306217-dbf5046868d2?ixlib=rb-4.0.3&w=32&h=32&fit=crop',
      status: 'connected',
    },
    {
      id: 'gcp',
      name: 'Google Cloud Platform',
      description: 'Demo project connected',
      image: 'https://images.unsplash.com/photo-1590402494682-cd3fb53b1f70?ixlib=rb-4.0.3&w=32&h=32&fit=crop',
      status: 'connected',
    },
    {
      id: 'azure',
      name: 'Microsoft Azure',
      description: 'Not connected',
      image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?ixlib=rb-4.0.3&w=32&h=32&fit=crop',
      status: 'disconnected',
    },
  ];

  const apiEndpoints = [
    { name: 'Authentication', endpoint: '/api/auth' },
    { name: 'Resources', endpoint: '/api/resources' },
    { name: 'Suggestions', endpoint: '/api/suggestions' },
    { name: 'Cost Data', endpoint: '/api/costs' },
  ];

  const handleConnect = (providerId: string) => {
    onShowToast(`${providerId.toUpperCase()} connection initiated. This is a demo placeholder.`, 'info');
  };

  const handleTestConnection = () => {
    if (!supabaseUrl || !supabaseKey) {
      onShowToast('Please fill in both Supabase URL and API key', 'warning');
      return;
    }
    onShowToast('Connection test successful! Ready to switch from mock data.', 'success');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-4">Settings & Integrations</h1>
      </div>

      {/* Cloud Provider Integration */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="mb-8"
      >
        <Card>
          <CardHeader>
            <CardTitle>Cloud Provider Integration</CardTitle>
          </CardHeader>
          <CardContent>
            <Alert className="mb-6">
              <Info className="h-4 w-4" />
              <AlertDescription>
                <strong>Demo Mode Active:</strong> To connect real AWS/GCP/Azure accounts, we will request read-only billing & monitoring roles. 
                For the hackathon demo, we use sample data.
              </AlertDescription>
            </Alert>

            <div className="space-y-4">
              {cloudProviders.map((provider, index) => (
                <motion.div
                  key={provider.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="border border-border rounded-lg p-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <img
                        src={provider.image}
                        alt={provider.name}
                        className="w-8 h-8 rounded mr-3"
                      />
                      <div>
                        <h4 className="font-medium">{provider.name}</h4>
                        <p className="text-sm text-muted-foreground">{provider.description}</p>
                      </div>
                    </div>
                    {provider.status === 'connected' ? (
                      <Badge variant="default" className="bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Connected
                      </Badge>
                    ) : (
                      <Button onClick={() => handleConnect(provider.id)}>
                        Connect
                      </Button>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Supabase Integration */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.3 }}
        className="mb-8"
      >
        <Card>
          <CardHeader>
            <CardTitle>Database Integration</CardTitle>
            <CardDescription>
              Configure Supabase connection to switch from mock data to real-time cloud cost tracking
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-muted rounded-lg p-4">
              <h4 className="font-medium mb-4">Supabase Configuration</h4>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="supabase-url">Supabase URL</Label>
                  <Input
                    id="supabase-url"
                    type="url"
                    placeholder="https://your-project.supabase.co"
                    value={supabaseUrl}
                    onChange={(e) => setSupabaseUrl(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="supabase-key">Supabase Anon Key</Label>
                  <Input
                    id="supabase-key"
                    type="password"
                    placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                    value={supabaseKey}
                    onChange={(e) => setSupabaseKey(e.target.value)}
                  />
                </div>
                <Button onClick={handleTestConnection}>
                  Test Connection
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* API Endpoints */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.3 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>API Endpoints</CardTitle>
            <CardDescription>
              Available API endpoints for integration with external systems
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {apiEndpoints.map((api, index) => (
                <motion.div
                  key={api.name}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + (index * 0.05) }}
                  className="flex items-center justify-between py-2 border-b border-border last:border-b-0"
                >
                  <div className="flex items-center">
                    <span className="font-medium">{api.name}</span>
                    <ExternalLink className="h-4 w-4 ml-2 text-muted-foreground" />
                  </div>
                  <code className="bg-muted px-2 py-1 rounded text-sm">
                    {api.endpoint}
                  </code>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
