import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { RefreshCw, Cloud, Zap } from 'lucide-react';

interface RealTimeRefreshButtonProps {
  onRefresh: () => void;
  currentProvider: string;
}

const providerNames = {
  all: 'All Cloud Providers',
  aws: 'AWS',
  gcp: 'Google Cloud Platform', 
  azure: 'Microsoft Azure'
};

export function RealTimeRefreshButton({ onRefresh, currentProvider }: RealTimeRefreshButtonProps) {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    onRefresh();
    setIsRefreshing(false);
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <Button
        onClick={handleRefresh}
        disabled={isRefreshing}
        className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white shadow-lg"
        size="lg"
      >
        {isRefreshing ? (
          <>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="mr-2"
            >
              <RefreshCw className="h-4 w-4" />
            </motion.div>
            <span>Fetching from {providerNames[currentProvider as keyof typeof providerNames]}...</span>
          </>
        ) : (
          <>
            <Zap className="mr-2 h-4 w-4" />
            <span>🔄 Refresh Data</span>
          </>
        )}
      </Button>
    </motion.div>
  );
}