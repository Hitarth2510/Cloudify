import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useAppContext } from '@/contexts/AppContext';

const providers = [
  {
    id: 'aws',
    name: 'Amazon Web Services',
    description: 'Connect your AWS account',
    image: 'https://images.unsplash.com/photo-1606868306217-dbf5046868d2?ixlib=rb-4.0.3&w=40&h=40&fit=crop',
  },
  {
    id: 'gcp',
    name: 'Google Cloud Platform', 
    description: 'Connect your GCP project',
    image: 'https://images.unsplash.com/photo-1590402494682-cd3fb53b1f70?ixlib=rb-4.0.3&w=40&h=40&fit=crop',
  },
  {
    id: 'azure',
    name: 'Microsoft Azure',
    description: 'Connect your Azure subscription',
    image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?ixlib=rb-4.0.3&w=40&h=40&fit=crop',
  },
];

export function OnboardingModal() {
  const { state, dispatch } = useAppContext();
  const [selectedProvider, setSelectedProvider] = useState<string>('');

  if (!state.showOnboardingModal) return null;

  const completeOnboarding = () => {
    dispatch({ type: 'SHOW_ONBOARDING_MODAL', payload: false });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
      <motion.div
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="bg-white dark:bg-slate-800 rounded-xl p-8 max-w-md w-full mx-4"
      >
        <h2 className="text-2xl font-bold mb-6 text-center">Connect Your Cloud Provider</h2>
        
        <div className="space-y-4 mb-6">
          {providers.map((provider) => (
            <div
              key={provider.id}
              className={`border-2 rounded-lg p-4 cursor-pointer transition-colors duration-200 ${
                selectedProvider === provider.id
                  ? 'border-primary'
                  : 'border-slate-200 dark:border-slate-600 hover:border-primary'
              }`}
              onClick={() => setSelectedProvider(provider.id)}
            >
              <div className="flex items-center">
                <img
                  src={provider.image}
                  alt={provider.name}
                  className="w-10 h-10 rounded mr-3"
                />
                <div>
                  <h3 className="font-medium">{provider.name}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{provider.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <Button
          onClick={completeOnboarding}
          variant="secondary"
          className="w-full"
        >
          Skip for now - Use demo data
        </Button>
      </motion.div>
    </div>
  );
}
