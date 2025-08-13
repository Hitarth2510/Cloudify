import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { X, Database, Activity, Clock, TrendingUp } from 'lucide-react';
import { useAppContext } from '@/contexts/AppContext';

export function DemoStatusBanner() {
  const { state } = useAppContext();
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible || !state.isAuthenticated) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -50, height: 0 }}
        animate={{ opacity: 1, y: 0, height: 'auto' }}
        exit={{ opacity: 0, y: -50, height: 0 }}
        className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 border-b border-green-200 dark:border-green-800"
      >
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
                  <Database className="w-4 h-4 text-white" />
                </div>
                <Badge variant="secondary" className="bg-green-100 text-green-800 border-green-200">
                  <Activity className="w-3 h-3 mr-1" />
                  Live Dashboard
                </Badge>
              </div>
              
              <div className="hidden sm:flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1 text-green-700 dark:text-green-300">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span>Real-time streaming active</span>
                </div>
                <div className="flex items-center gap-1 text-blue-700 dark:text-blue-300">
                  <TrendingUp className="w-3 h-3" />
                  <span>Cost optimization enabled</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <div className="text-xs text-gray-600 dark:text-gray-400 hidden md:block">
                Monitoring cloud costs across AWS, GCP, and Azure
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsVisible(false)}
                className="h-8 w-8 p-0"
              >
                <X className="w-4 h-4" />
                <span className="sr-only">Close banner</span>
              </Button>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}