import { Instance, CloudProvider, InstanceState } from '@shared/schema';
import { SiAmazon, SiGooglecloud } from 'react-icons/si';
import { Activity, Square, XCircle, Cloud, Database } from 'lucide-react';

interface InstancesTableProps {
  instances: Instance[];
  className?: string;
}

const getProviderIcon = (provider: CloudProvider) => {
  const iconProps = { size: 20, className: "flex-shrink-0" };
  
  switch (provider) {
    case 'aws':
      return <SiAmazon {...iconProps} className="text-orange-500" />;
    case 'gcp':
      return <SiGooglecloud {...iconProps} className="text-blue-500" />;
    case 'azure':
      return <Cloud {...iconProps} className="text-blue-600" />;
    default:
      return null;
  }
};

const getProviderName = (provider: CloudProvider) => {
  switch (provider) {
    case 'aws':
      return 'AWS';
    case 'gcp':
      return 'Google Cloud';
    case 'azure':
      return 'Microsoft Azure';
    default:
      return provider;
  }
};

const getStateIcon = (state: InstanceState) => {
  const iconProps = { size: 16, className: "flex-shrink-0" };
  
  switch (state) {
    case 'running':
      return <Activity {...iconProps} className="text-green-500" />;
    case 'stopped':
      return <Square {...iconProps} className="text-yellow-500" />;
    case 'terminated':
      return <XCircle {...iconProps} className="text-red-500" />;
    default:
      return null;
  }
};

const getStateColor = (state: InstanceState) => {
  switch (state) {
    case 'running':
      return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
    case 'stopped':
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
    case 'terminated':
      return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
  }
};

const InstancesTable = ({ instances, className = "" }: InstancesTableProps) => {
  const runningInstances = instances.filter(i => i.state === 'running').length;
  const totalCost = instances
    .filter(i => i.state === 'running')
    .reduce((sum, i) => sum + i.hourlyUsd, 0);

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg border shadow-sm ${className}`}>
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Cloud Instances
          </h3>
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-gray-600 dark:text-gray-300">
                {runningInstances} Running
              </span>
            </div>
            <div className="text-gray-500 dark:text-gray-400">
              Total: ₹{totalCost.toFixed(2)}/hr
            </div>
          </div>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-700/50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Instance
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Provider
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Type
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Region
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Resources
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Cost
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {instances.map((instance) => (
              <tr 
                key={instance.id} 
                className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors duration-150"
              >
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-mono text-gray-900 dark:text-gray-100">
                    {instance.id}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center space-x-2">
                    {getProviderIcon(instance.provider)}
                    <span className="text-sm text-gray-900 dark:text-gray-100">
                      {getProviderName(instance.provider)}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    {instance.type}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    {instance.region}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    {instance.vcpu} vCPU, {instance.memGb}GB RAM
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    ₹{instance.hourlyUsd.toFixed(2)}/hr
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStateColor(instance.state)}`}>
                    <span className="mr-1.5">{getStateIcon(instance.state)}</span>
                    {instance.state.charAt(0).toUpperCase() + instance.state.slice(1)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {instances.length === 0 && (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <div className="text-center">
              <Database className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>No instances found in database</p>
              <p className="text-sm">Seed the database to see real instance data</p>
            </div>
          </div>
        )}
      </div>
      
      <div className="px-6 py-3 bg-gray-50 dark:bg-gray-700/30 text-xs text-gray-500 dark:text-gray-400 border-t border-gray-200 dark:border-gray-700">
        Last updated: {new Date().toLocaleTimeString()}
      </div>
    </div>
  );
};

export default InstancesTable;