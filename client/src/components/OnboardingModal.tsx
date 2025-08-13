import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Cloud, CheckCircle, ArrowRight, Link2, Loader2, Database } from 'lucide-react';
import { useAppContext } from '@/contexts/AppContext';

type OnboardingStep = 'signin' | 'connect' | 'loading' | 'complete';

const providers = [
  { 
    id: 'aws', 
    name: 'Amazon Web Services', 
    icon: '🟡', 
    description: 'Connect your AWS account',
    color: 'bg-yellow-50 border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-700'
  },
  { 
    id: 'gcp', 
    name: 'Google Cloud Platform', 
    icon: '🔵', 
    description: 'Connect your GCP project',
    color: 'bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-700'
  },
  { 
    id: 'azure', 
    name: 'Microsoft Azure', 
    icon: '🔷', 
    description: 'Connect your Azure subscription',
    color: 'bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-700'
  }
];

export function OnboardingModal() {
  const { state, dispatch } = useAppContext();
  const [currentStep, setCurrentStep] = useState<OnboardingStep>('signin');
  const [selectedProvider, setSelectedProvider] = useState<string>('');
  const [accountName, setAccountName] = useState<string>('');

  if (!state.showOnboardingModal) return null;

  const handleSignIn = () => {
    setCurrentStep('connect');
  };

  const handleConnect = async () => {
    if (!selectedProvider || !accountName.trim()) return;
    
    setCurrentStep('loading');
    
    // Simulate connection delay
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Set the selected provider in context
    dispatch({ type: 'SET_CURRENT_PROVIDER', payload: selectedProvider });
    
    setCurrentStep('complete');
    
    // Complete onboarding after showing success
    setTimeout(() => {
      dispatch({ type: 'SHOW_ONBOARDING_MODAL', payload: false });
    }, 2000);
  };

  const skipOnboarding = () => {
    dispatch({ type: 'SHOW_ONBOARDING_MODAL', payload: false });
  };

  const stepContent = {
    signin: (
      <motion.div
        key="signin"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        className="text-center"
      >
        <div className="mb-6">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mx-auto mb-4 flex items-center justify-center">
            <Cloud className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Welcome to Cloudify</h2>
          <p className="text-muted-foreground">Your AI-powered cloud cost optimization platform</p>
        </div>
        
        <div className="space-y-4 mb-6">
          <div className="flex items-center justify-center space-x-2 text-sm text-muted-foreground">
            <CheckCircle className="w-4 h-4 text-green-500" />
            <span>Multi-cloud cost tracking</span>
          </div>
          <div className="flex items-center justify-center space-x-2 text-sm text-muted-foreground">
            <CheckCircle className="w-4 h-4 text-green-500" />
            <span>AI-powered optimization suggestions</span>
          </div>
          <div className="flex items-center justify-center space-x-2 text-sm text-muted-foreground">
            <CheckCircle className="w-4 h-4 text-green-500" />
            <span>Real-time cost monitoring</span>
          </div>
        </div>
        
        <Button onClick={handleSignIn} className="w-full mb-4">
          Get Started
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
        
        <Button variant="ghost" onClick={skipOnboarding} className="w-full text-sm">
          Skip Setup
        </Button>
      </motion.div>
    ),

    connect: (
      <motion.div
        key="connect"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
      >
        <h2 className="text-2xl font-bold mb-6 text-center">Connect Your Cloud Account</h2>
        
        <div className="space-y-4 mb-6">
          <Label>Select your primary cloud provider:</Label>
          {providers.map((provider) => (
            <div
              key={provider.id}
              className={`border-2 rounded-lg p-4 cursor-pointer transition-all duration-200 ${
                selectedProvider === provider.id
                  ? `border-primary ${provider.color}` 
                  : 'border-border hover:border-primary/50'
              }`}
              onClick={() => setSelectedProvider(provider.id)}
            >
              <div className="flex items-center">
                <span className="text-2xl mr-3">{provider.icon}</span>
                <div>
                  <h3 className="font-medium">{provider.name}</h3>
                  <p className="text-sm text-muted-foreground">{provider.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="space-y-2 mb-6">
          <Label htmlFor="account-name">Account/Project Name:</Label>
          <Input
            id="account-name"
            value={accountName}
            onChange={(e) => setAccountName(e.target.value)}
            placeholder="e.g., My Production Account"
            className="w-full"
          />
        </div>
        
        <div className="flex space-x-3">
          <Button 
            variant="outline" 
            onClick={() => setCurrentStep('signin')} 
            className="w-full"
          >
            Back
          </Button>
          <Button
            onClick={handleConnect}
            disabled={!selectedProvider || !accountName.trim()}
            className="w-full"
          >
            <Link2 className="w-4 h-4 mr-2" />
            Connect Account
          </Button>
        </div>
        
        <Button variant="ghost" onClick={skipOnboarding} className="w-full text-sm mt-3">
          Skip Setup
        </Button>
      </motion.div>
    ),

    loading: (
      <motion.div
        key="loading"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center py-8"
      >
        <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mx-auto mb-6 flex items-center justify-center">
          <Loader2 className="w-10 h-10 text-white animate-spin" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Connecting Your Account</h2>
        <p className="text-muted-foreground mb-6">
          Securely establishing connection to {providers.find(p => p.id === selectedProvider)?.name}...
        </p>
        <div className="max-w-xs mx-auto">
          <div className="bg-secondary rounded-full h-2 overflow-hidden">
            <motion.div
              className="h-full bg-primary"
              initial={{ width: 0 }}
              animate={{ width: "100%" }}
              transition={{ duration: 3, ease: "easeInOut" }}
            />
          </div>
        </div>
      </motion.div>
    ),

    complete: (
      <motion.div
        key="complete"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center"
      >
        <div className="w-20 h-20 bg-green-500 rounded-full mx-auto mb-6 flex items-center justify-center">
          <CheckCircle className="w-10 h-10 text-white" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Successfully Connected!</h2>
        <p className="text-muted-foreground mb-6">
          Your {providers.find(p => p.id === selectedProvider)?.name} account "{accountName}" is now connected.
        </p>
        
        {/* Data Ready Badge */}
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center">
              <Database className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-green-900 dark:text-green-100 mb-2">
                Dashboard Ready
              </h3>
              <p className="text-green-800 dark:text-green-200 text-sm">
                Your dashboard is now populated with cloud cost data across AWS, GCP, and Azure. 
                This includes performance metrics, cost tracking in Indian Rupees (₹), and real-time updates to help you 
                monitor and optimize your cloud infrastructure costs.
              </p>
            </div>
          </div>
        </div>
        
        <p className="text-sm text-muted-foreground">
          Redirecting to your dashboard in a moment...
        </p>
      </motion.div>
    )
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardContent className="p-8">
          <AnimatePresence mode="wait">
            {stepContent[currentStep]}
          </AnimatePresence>
        </CardContent>
      </Card>
    </div>
  );
}