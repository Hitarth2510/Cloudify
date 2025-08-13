import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Loader2, Cloud, CheckCircle2, AlertCircle } from 'lucide-react';

interface CloudProvider {
  id: 'aws' | 'gcp' | 'azure';
  name: string;
  icon: React.ReactNode;
  color: string;
  placeholder: string;
  description: string;
}

const providers: CloudProvider[] = [
  {
    id: 'aws',
    name: 'Amazon Web Services',
    icon: <Cloud className="w-5 h-5" />,
    color: 'border-orange-500 bg-orange-50 text-orange-700',
    placeholder: 'AKIA...',
    description: 'Connect your AWS account to monitor EC2, RDS, and other services'
  },
  {
    id: 'gcp',
    name: 'Google Cloud Platform',
    icon: <Cloud className="w-5 h-5" />,
    color: 'border-blue-500 bg-blue-50 text-blue-700',
    placeholder: 'AIza...',
    description: 'Monitor Compute Engine, Cloud SQL, and GCP resources'
  },
  {
    id: 'azure',
    name: 'Microsoft Azure',
    icon: <Cloud className="w-5 h-5" />,
    color: 'border-blue-600 bg-blue-50 text-blue-800',
    placeholder: 'xxxxxxxx-xxxx-xxxx...',
    description: 'Connect to Virtual Machines, Storage, and Azure services'
  }
];

interface CloudApiConnectProps {
  onComplete: () => void;
}

export default function CloudApiConnect({ onComplete }: CloudApiConnectProps) {
  const [activeProvider, setActiveProvider] = useState<string>('aws');
  const [apiKeys, setApiKeys] = useState<Record<string, string>>({});
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectedProviders, setConnectedProviders] = useState<Set<string>>(new Set());

  const handleApiKeyChange = (provider: string, value: string) => {
    setApiKeys(prev => ({ ...prev, [provider]: value }));
  };

  const connectProvider = async (provider: CloudProvider) => {
    const apiKey = apiKeys[provider.id];
    if (!apiKey || apiKey.length < 10) {
      return;
    }

    setIsConnecting(true);
    
    // Simulate API connection
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    setConnectedProviders(prev => new Set(Array.from(prev).concat(provider.id)));
    setIsConnecting(false);
  };

  const proceedToDashboard = async () => {
    if (connectedProviders.size === 0) return;
    
    setIsConnecting(true);
    
    // Simulate final connection setup
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    onComplete();
  };

  const connectedCount = connectedProviders.size;
  const canProceed = connectedCount > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <Card className="w-full max-w-4xl">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center mb-4">
            <Cloud className="w-12 h-12 text-blue-600" />
          </div>
          <CardTitle className="text-3xl font-bold">Connect Your Cloud Providers</CardTitle>
          <CardDescription className="text-lg">
            Securely connect your cloud accounts to start monitoring costs and optimizing resources
          </CardDescription>
          
          <div className="flex items-center justify-center gap-4 mt-4">
            <Badge variant={connectedCount > 0 ? "default" : "secondary"}>
              {connectedCount} of 3 providers connected
            </Badge>
            {connectedCount > 0 && (
              <Badge variant="outline" className="text-green-600">
                <CheckCircle2 className="w-3 h-3 mr-1" />
                Ready to proceed
              </Badge>
            )}
          </div>
        </CardHeader>
        
        <CardContent>
          <Tabs value={activeProvider} onValueChange={setActiveProvider} className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              {providers.map(provider => (
                <TabsTrigger 
                  key={provider.id} 
                  value={provider.id}
                  className="relative"
                >
                  <div className="flex items-center gap-2">
                    {provider.icon}
                    {provider.name.split(' ')[0]}
                    {connectedProviders.has(provider.id) && (
                      <CheckCircle2 className="w-4 h-4 text-green-500 absolute -top-1 -right-1" />
                    )}
                  </div>
                </TabsTrigger>
              ))}
            </TabsList>
            
            {providers.map(provider => (
              <TabsContent key={provider.id} value={provider.id} className="mt-6">
                <Card className={`border-2 ${connectedProviders.has(provider.id) ? 'border-green-500 bg-green-50 dark:bg-green-950' : provider.color}`}>
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      {provider.icon}
                      <div>
                        <CardTitle className="text-xl">{provider.name}</CardTitle>
                        <CardDescription>{provider.description}</CardDescription>
                      </div>
                      {connectedProviders.has(provider.id) && (
                        <Badge className="ml-auto bg-green-500 text-white">
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                          Connected
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  
                  <CardContent>
                    {!connectedProviders.has(provider.id) ? (
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor={`api-key-${provider.id}`} className="text-sm font-medium">
                            API Key / Access Token
                          </Label>
                          <Input
                            id={`api-key-${provider.id}`}
                            type="password"
                            placeholder={provider.placeholder}
                            value={apiKeys[provider.id] || ''}
                            onChange={(e) => handleApiKeyChange(provider.id, e.target.value)}
                            className="mt-2"
                            data-testid={`input-api-key-${provider.id}`}
                          />
                          <p className="text-xs text-gray-500 mt-1">
                            This is a demo - any key longer than 10 characters will work
                          </p>
                        </div>
                        
                        <Button 
                          onClick={() => connectProvider(provider)}
                          disabled={!apiKeys[provider.id] || apiKeys[provider.id].length < 10 || isConnecting}
                          className="w-full"
                          data-testid={`button-connect-${provider.id}`}
                        >
                          {isConnecting ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Connecting...
                            </>
                          ) : (
                            `Connect ${provider.name.split(' ')[0]}`
                          )}
                        </Button>
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-3" />
                        <h3 className="text-lg font-semibold text-green-700 dark:text-green-300">
                          Successfully Connected!
                        </h3>
                        <p className="text-sm text-green-600 dark:text-green-400">
                          {provider.name} is now monitoring your resources
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            ))}
          </Tabs>
          
          <div className="mt-8 pt-6 border-t">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                {canProceed ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                    Ready to access your cloud dashboard
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-4 h-4 text-orange-500" />
                    Connect at least one provider to continue
                  </>
                )}
              </div>
              
              <Button 
                onClick={proceedToDashboard}
                disabled={!canProceed || isConnecting}
                size="lg"
                className="min-w-[150px]"
                data-testid="button-proceed-dashboard"
              >
                {isConnecting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Setting up...
                  </>
                ) : (
                  'Access Dashboard'
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}