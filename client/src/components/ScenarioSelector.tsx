import { ScenarioType } from '../hooks/useMetricsStream';
import { TrendingUp, Zap, Moon } from 'lucide-react';

interface ScenarioSelectorProps {
  currentScenario: ScenarioType;
  onScenarioChange: (scenario: ScenarioType) => void;
  isConnected: boolean;
  className?: string;
}

const scenarioConfig = {
  steady: {
    label: 'Steady Load',
    description: 'Normal business hours with predictable patterns',
    icon: TrendingUp,
    color: 'text-blue-600 dark:text-blue-400',
    bgColor: 'bg-blue-50 dark:bg-blue-900/20',
    borderColor: 'border-blue-200 dark:border-blue-800',
  },
  spiky: {
    label: 'High Traffic',
    description: 'Peak periods with sudden demand spikes',
    icon: Zap,
    color: 'text-orange-600 dark:text-orange-400',
    bgColor: 'bg-orange-50 dark:bg-orange-900/20',
    borderColor: 'border-orange-200 dark:border-orange-800',
  },
  idle: {
    label: 'Low Activity',
    description: 'Off-hours with minimal resource usage',
    icon: Moon,
    color: 'text-green-600 dark:text-green-400',
    bgColor: 'bg-green-50 dark:bg-green-900/20',
    borderColor: 'border-green-200 dark:border-green-800',
  },
};

const ScenarioSelector = ({ 
  currentScenario, 
  onScenarioChange, 
  isConnected, 
  className = "" 
}: ScenarioSelectorProps) => {
  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg border shadow-sm p-4 ${className}`}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100">
          Demo Scenario
        </h3>
        <div className="flex items-center space-x-2">
          <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'} ${isConnected ? 'animate-pulse' : ''}`}></div>
          <span className={`text-xs ${isConnected ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
            {isConnected ? 'Connected' : 'Disconnected'}
          </span>
        </div>
      </div>
      
      <div className="space-y-2">
        {(Object.entries(scenarioConfig) as [ScenarioType, typeof scenarioConfig.steady][]).map(([scenario, config]) => {
          const Icon = config.icon;
          const isSelected = scenario === currentScenario;
          
          return (
            <button
              key={scenario}
              onClick={() => onScenarioChange(scenario)}
              disabled={!isConnected}
              className={`w-full text-left p-3 rounded-lg border transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
                isSelected
                  ? `${config.bgColor} ${config.borderColor} ${config.color}`
                  : 'bg-gray-50 dark:bg-gray-700/50 border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
              }`}
            >
              <div className="flex items-start space-x-3">
                <Icon size={20} className={isSelected ? config.color : 'text-gray-400'} />
                <div className="flex-1 min-w-0">
                  <div className={`text-sm font-medium ${isSelected ? config.color : 'text-gray-900 dark:text-gray-100'}`}>
                    {config.label}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    {config.description}
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
      
      <div className="mt-3 text-xs text-gray-500 dark:text-gray-400">
        Switch scenarios to see different traffic patterns in real-time
      </div>
    </div>
  );
};

export default ScenarioSelector;