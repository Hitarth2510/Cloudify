import { motion } from 'framer-motion';
import { Zap, Database, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ScenarioButtonsProps {
  onShowToast: (message: string, type: 'success' | 'info' | 'warning' | 'error') => void;
  onTriggerScenario: (scenario: 'idle-ec2' | 'oversized-db' | 'budget-alert') => void;
}

export function ScenarioButtons({ onShowToast, onTriggerScenario }: ScenarioButtonsProps) {
  const scenarios = [
    {
      id: 'idle-ec2' as const,
      label: 'Idle EC2 Instance',
      description: 'Simulate stopping idle resources',
      icon: Zap,
      color: 'bg-red-500 hover:bg-red-600',
      action: () => {
        onTriggerScenario('idle-ec2');
        onShowToast('EC2 instance i-0ab123def456 stopped → Projected savings ₹300/month', 'success');
      }
    },
    {
      id: 'oversized-db' as const,
      label: 'Oversized Database',
      description: 'Simulate downsizing RDS instance',
      icon: Database,
      color: 'bg-amber-500 hover:bg-amber-600',
      action: () => {
        onTriggerScenario('oversized-db');
        onShowToast('RDS instance resized to db.r5.large → Projected savings ₹450/month', 'success');
      }
    },
    {
      id: 'budget-alert' as const,
      label: 'Budget Alert',
      description: 'Trigger cost alert scenario',
      icon: AlertTriangle,
      color: 'bg-orange-500 hover:bg-orange-600',
      action: () => {
        onTriggerScenario('budget-alert');
        onShowToast('Budget alert triggered → 85% of monthly budget used', 'warning');
      }
    }
  ];

  return (
    <div className="mb-8">
      <h3 className="text-lg font-semibold mb-4">🎯 Demo Scenarios</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {scenarios.map((scenario, index) => {
          const Icon = scenario.icon;
          return (
            <motion.div
              key={scenario.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Button
                onClick={scenario.action}
                className={`${scenario.color} text-white w-full h-auto p-4 flex-col items-start space-y-2 hover:scale-105 transition-all duration-200`}
                variant="default"
              >
                <div className="flex items-center space-x-2 w-full">
                  <Icon size={20} />
                  <span className="font-semibold">{scenario.label}</span>
                </div>
                <p className="text-xs text-white/90 text-left">
                  {scenario.description}
                </p>
              </Button>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}