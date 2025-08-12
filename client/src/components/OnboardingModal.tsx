import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAppContext } from '@/contexts/AppContext';
import { Cloud, Key, CheckCircle, ArrowRight } from 'lucide-react';

const providers = [
  {
    id: 'aws',
    name: 'Amazon Web Services',
    description: 'Connect your AWS account',
    icon: '🟠',
    color: 'border-orange-200 bg-orange-50 dark:bg-orange-900/20'
  },
  {
    id: 'gcp',
    name: 'Google Cloud Platform', 
    description: 'Connect your GCP project',
    icon: '🔵',
    color: 'border-blue-200 bg-blue-50 dark:bg-blue-900/20'
  },
  {
    id: 'azure',
    name: 'Microsoft Azure',
    description: 'Connect your Azure subscription',
    icon: '🔷',
    color: 'border-sky-200 bg-sky-50 dark:bg-sky-900/20'
  },
];

type OnboardingStep = 'signin' | 'connect' | 'loading' | 'complete';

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
          Skip - Use demo data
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

        {selectedProvider && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="space-y-4 mb-6"
          >
            <div>
              <Label htmlFor="accountName">Account Name (for demo)</Label>
              <Input
                id="accountName"
                placeholder="e.g., Production Account"
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                className="mt-1"
              />
            </div>
          </motion.div>
        )}
        
        <Button 
          onClick={handleConnect} 
          disabled={!selectedProvider || !accountName.trim()}
          className="w-full mb-4"
        >
          Connect Account
          <Key className="w-4 h-4 ml-2" />
        </Button>
        
        <Button variant="ghost" onClick={skipOnboarding} className="w-full text-sm">
          Skip - Use demo data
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
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full mx-auto mb-6"
        />
        <h2 className="text-xl font-bold mb-2">Connecting to {providers.find(p => p.id === selectedProvider)?.name}</h2>
        <p className="text-muted-foreground mb-4">Fetching your cloud resources and cost data...</p>
        <div className="space-y-2 text-sm text-muted-foreground">
          <motion.div
            initial={{ opacity: 0.5 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex items-center justify-center space-x-2"
          >
            <CheckCircle className="w-4 h-4 text-green-500" />
            <span>Authenticated successfully</span>
          </motion.div>
          <motion.div
            initial={{ opacity: 0.5 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
            className="flex items-center justify-center space-x-2"
          >
            <CheckCircle className="w-4 h-4 text-green-500" />
            <span>Scanning cloud resources...</span>
          </motion.div>
          <motion.div
            initial={{ opacity: 0.5 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2.5 }}
            className="flex items-center justify-center space-x-2"
          >
            <CheckCircle className="w-4 h-4 text-green-500" />
            <span>Analyzing cost patterns...</span>
          </motion.div>
        </div>
      </motion.div>
    ),

    complete: (
      <motion.div
        key="complete"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center py-8"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="w-20 h-20 bg-green-100 dark:bg-green-900 rounded-full mx-auto mb-6 flex items-center justify-center"
        >
          <CheckCircle className="w-12 h-12 text-green-600 dark:text-green-400" />
        </motion.div>
        <h2 className="text-2xl font-bold mb-2">All Set!</h2>
        <p className="text-muted-foreground mb-4">
          Your {providers.find(p => p.id === selectedProvider)?.name} account is connected.
        </p>
        <p className="text-sm text-muted-foreground">
          Redirecting to your dashboard...
        </p>
      </motion.div>
    )
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
      <motion.div
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="bg-background border rounded-xl p-8 max-w-md w-full mx-4 shadow-2xl"
      >
        <AnimatePresence mode="wait">
          {stepContent[currentStep]}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
