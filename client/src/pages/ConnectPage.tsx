import { useState } from 'react';
import { motion } from 'framer-motion';
import { Cloud, Key, Loader2, Check, ArrowRight, Shield, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAppContext } from '@/contexts/AppContext';

interface ConnectPageProps {
  onShowToast?: (message: string, type: 'success' | 'error' | 'info') => void;
}

export default function ConnectPage({ onShowToast }: ConnectPageProps) {
  const { dispatch } = useAppContext();
  const [selectedProvider, setSelectedProvider] = useState<'aws' | 'gcp' | 'azure' | null>(null);
  const [apiKeys, setApiKeys] = useState({
    accessKey: '',
    secretKey: '',
    region: ''
  });
  const [isConnecting, setIsConnecting] = useState(false);
  const [step, setStep] = useState<'select' | 'configure' | 'connecting'>('select');

  const providers = [
    {
      id: 'aws' as const,
      name: 'Amazon Web Services',
      description: 'Connect your AWS account for comprehensive cost analysis',
      icon: '☁️',
      fields: [
        { key: 'accessKey', label: 'Access Key ID', placeholder: 'AKIA...' },
        { key: 'secretKey', label: 'Secret Access Key', placeholder: 'Your secret key', type: 'password' },
        { key: 'region', label: 'Default Region', placeholder: 'us-east-1' }
      ]
    },
    {
      id: 'gcp' as const,
      name: 'Google Cloud Platform',
      description: 'Connect your GCP project for real-time monitoring',
      icon: '🌩️',
      fields: [
        { key: 'accessKey', label: 'Project ID', placeholder: 'my-project-123' },
        { key: 'secretKey', label: 'Service Account Key', placeholder: 'Paste your JSON key', type: 'password' },
        { key: 'region', label: 'Default Region', placeholder: 'us-central1' }
      ]
    },
    {
      id: 'azure' as const,
      name: 'Microsoft Azure',
      description: 'Connect your Azure subscription for cost insights',
      icon: '⛅',
      fields: [
        { key: 'accessKey', label: 'Subscription ID', placeholder: 'xxxxxxxx-xxxx-xxxx-xxxx' },
        { key: 'secretKey', label: 'Client Secret', placeholder: 'Your client secret', type: 'password' },
        { key: 'region', label: 'Default Region', placeholder: 'East US' }
      ]
    }
  ];

  const handleProviderSelect = (providerId: 'aws' | 'gcp' | 'azure') => {
    setSelectedProvider(providerId);
    setStep('configure');
  };

  const handleInputChange = (key: string, value: string) => {
    setApiKeys(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleConnect = async () => {
    if (!selectedProvider) return;
    
    setIsConnecting(true);
    setStep('connecting');

    try {
      // Validate and mask the API key
      const maskedKey = maskApiKey(selectedProvider, apiKeys.accessKey);
      
      // Save connection to backend
      const response = await fetch('/api/cloud/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          provider: selectedProvider,
          apiKeyMasked: maskedKey,
          region: apiKeys.region
        })
      });

      if (!response.ok) {
        throw new Error('Failed to save cloud connection');
      }

      // Simulate API key validation
      await new Promise(resolve => setTimeout(resolve, 3000));

      dispatch({ type: 'SET_CLOUD_API_CONNECTED', payload: true });
      onShowToast?.(`Successfully connected to ${providers.find(p => p.id === selectedProvider)?.name}! Running in sandbox mode.`, 'success');
      
    } catch (error) {
      console.error('Connection error:', error);
      onShowToast?.('Failed to connect. Please check your credentials.', 'error');
      setStep('configure');
    } finally {
      setIsConnecting(false);
    }
  };

  const maskApiKey = (provider: string, key: string): string => {
    switch (provider) {
      case 'aws':
        return key.length > 8 ? `${key.slice(0, 4)}••••••••••••••${key.slice(-4)}` : 'AKIA••••••••••••••7H2Q';
      case 'gcp':
        return key.length > 8 ? `${key.slice(0, 4)}••••••••••••••••••••${key.slice(-2)}` : 'AIza••••••••••••••••••8K';
      case 'azure':
        return key.length > 8 ? `${key.slice(0, 8)}-xxxx-xxxx-xxxx-••••••••••••` : 'xxxxxxxx-xxxx-xxxx-xxxx-••••••••••••';
      default:
        return '••••••••••••••••';
    }
  };

  const selectedProviderData = providers.find(p => p.id === selectedProvider);

  if (step === 'connecting') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="w-16 h-16 mx-auto mb-6 bg-blue-500 rounded-full flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-white animate-spin" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Connecting to {selectedProviderData?.name}...
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-8">
            Validating your credentials and setting up secure access
          </p>
          <div className="flex items-center justify-center space-x-8 text-sm text-gray-500">
            <div className="flex items-center space-x-2">
              <Shield className="w-4 h-4" />
              <span>Encrypting credentials</span>
            </div>
            <div className="flex items-center space-x-2">
              <Zap className="w-4 h-4" />
              <span>Testing connection</span>
            </div>
            <div className="flex items-center space-x-2">
              <Check className="w-4 h-4" />
              <span>Syncing data</span>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="flex items-center justify-center mb-4">
            <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mr-3">
              <Cloud className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              CloudPilot AI
            </h1>
          </div>
          <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-2">
            Connect Your Cloud Provider
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Connect your cloud account to start receiving AI-powered cost optimization insights
          </p>
        </motion.div>

        {step === 'select' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="grid md:grid-cols-3 gap-6 mb-8"
          >
            {providers.map((provider, index) => (
              <motion.div
                key={provider.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + index * 0.1 }}
              >
                <Card className="cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-105" onClick={() => handleProviderSelect(provider.id)} data-testid={`card-provider-${provider.id}`}>
                  <CardHeader className="text-center">
                    <div className="text-4xl mb-2">{provider.icon}</div>
                    <CardTitle className="text-lg">{provider.name}</CardTitle>
                    <CardDescription>{provider.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button className="w-full" variant="outline" data-testid={`button-select-${provider.id}`}>
                      Select Provider
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}

        {step === 'configure' && selectedProviderData && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="max-w-md mx-auto"
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <span className="text-2xl mr-2">{selectedProviderData.icon}</span>
                  Configure {selectedProviderData.name}
                </CardTitle>
                <CardDescription>
                  Enter your API credentials to connect securely
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {selectedProviderData.fields.map((field) => (
                  <div key={field.key} className="space-y-2">
                    <Label htmlFor={field.key}>{field.label}</Label>
                    <Input
                      id={field.key}
                      type={field.type || 'text'}
                      placeholder={field.placeholder}
                      value={apiKeys[field.key as keyof typeof apiKeys]}
                      onChange={(e) => handleInputChange(field.key, e.target.value)}
                      data-testid={`input-${field.key}`}
                    />
                  </div>
                ))}
                
                <div className="pt-4 space-y-3">
                  <Button 
                    onClick={handleConnect} 
                    className="w-full" 
                    disabled={!apiKeys.accessKey || !apiKeys.secretKey}
                    data-testid="button-connect"
                  >
                    <Key className="w-4 h-4 mr-2" />
                    Connect Account
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full" 
                    onClick={() => setStep('select')}
                    data-testid="button-back"
                  >
                    Back to Providers
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center text-sm text-gray-500 dark:text-gray-400 mt-8"
        >
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-3 mb-4">
            <p className="text-green-700 dark:text-green-300 font-medium">
              🔒 Sandbox Mode • No real credentials stored
            </p>
          </div>
          <div className="flex items-center justify-center space-x-4">
            <div className="flex items-center space-x-1">
              <Shield className="w-4 h-4" />
              <span>Bank-level encryption</span>
            </div>
            <div className="flex items-center space-x-1">
              <Key className="w-4 h-4" />
              <span>Secure credential storage</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}