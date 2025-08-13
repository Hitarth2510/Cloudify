import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Cloud, CheckCircle, ArrowRight, Database } from 'lucide-react';
import { useAppContext } from '@/contexts/AppContext';
import CloudApiConnect from '@/components/CloudApiConnect';

type OnboardingStep = 'signin' | 'connect' | 'complete';

export function OnboardingModal() {
  const { state, dispatch } = useAppContext();
  const [currentStep, setCurrentStep] = useState<OnboardingStep>('signin');

  if (!state.showOnboardingModal) return null;

  const handleSignIn = () => {
    setCurrentStep('connect');
  };

  const handleCloudConnectComplete = () => {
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
        className="w-full max-w-none"
      >
        <CloudApiConnect onComplete={handleCloudConnectComplete} />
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
          Your cloud accounts are now connected and ready for monitoring.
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
                optimize cloud spending with AI recommendations.
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    )
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <Card className="w-full max-w-2xl mx-4 max-h-[90vh] overflow-auto">
        <CardContent className="p-8">
          <AnimatePresence mode="wait">
            {stepContent[currentStep]}
          </AnimatePresence>
        </CardContent>
      </Card>
    </div>
  );
}