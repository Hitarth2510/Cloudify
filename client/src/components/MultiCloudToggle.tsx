import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface MultiCloudToggleProps {
  currentProvider: string;
  onProviderChange: (provider: string) => void;
}

const providers = [
  { id: 'all', name: 'All Clouds', icon: '☁️', color: 'bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700' },
  { id: 'aws', name: 'AWS', icon: '🟠', color: 'bg-orange-100 hover:bg-orange-200 dark:bg-orange-900/20 dark:hover:bg-orange-900/40' },
  { id: 'gcp', name: 'GCP', icon: '🔵', color: 'bg-blue-100 hover:bg-blue-200 dark:bg-blue-900/20 dark:hover:bg-blue-900/40' },
  { id: 'azure', name: 'Azure', icon: '🔷', color: 'bg-sky-100 hover:bg-sky-200 dark:bg-sky-900/20 dark:hover:bg-sky-900/40' }
];

export function MultiCloudToggle({ currentProvider, onProviderChange }: MultiCloudToggleProps) {
  return (
    <Card className="p-1 w-fit">
      <div className="flex space-x-1">
        {providers.map((provider) => (
          <motion.div
            key={provider.id}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Button
              variant={currentProvider === provider.id ? "default" : "ghost"}
              size="sm"
              onClick={() => onProviderChange(provider.id)}
              className={`
                flex items-center space-x-2 transition-all duration-200
                ${currentProvider === provider.id 
                  ? 'bg-primary text-primary-foreground shadow-md' 
                  : provider.color
                }
              `}
            >
              <span className="text-base">{provider.icon}</span>
              <span className="font-medium">{provider.name}</span>
            </Button>
          </motion.div>
        ))}
      </div>
    </Card>
  );
}