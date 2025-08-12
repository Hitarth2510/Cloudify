import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAppContext } from '@/contexts/AppContext';
import { ResourcesTableEnhanced } from '@/components/ResourcesTableEnhanced';
import { SecureActionModal } from '@/components/SecureActionModal';
import { MultiCloudToggle } from '@/components/MultiCloudToggle';
import { RealTimeRefreshButton } from '@/components/RealTimeRefreshButton';

interface ResourcesProps {
  onShowToast: (message: string, type: 'success' | 'info' | 'warning' | 'error') => void;
}

export function Resources({ onShowToast }: ResourcesProps) {
  const { state, dispatch } = useAppContext();
  const [secureActionModal, setSecureActionModal] = useState<{
    isOpen: boolean;
    action: string;
    resourceName: string;
    resourceType: string;
  }>({ isOpen: false, action: '', resourceName: '', resourceType: '' });

  const handleProviderChange = (provider: string) => {
    dispatch({ type: 'SET_CURRENT_PROVIDER', payload: provider });
    onShowToast(`Switched to ${provider === 'all' ? 'All Clouds' : provider.toUpperCase()} view`, 'info');
  };

  const handleRefresh = () => {
    onShowToast('Resource data refreshed successfully', 'success');
  };

  const handleSecureAction = (action: string, resourceName: string, resourceType: string) => {
    setSecureActionModal({
      isOpen: true,
      action,
      resourceName,
      resourceType
    });
  };

  const handleSecureActionConfirm = () => {
    const { action, resourceName } = secureActionModal;
    onShowToast(`${action} action completed for ${resourceName}`, 'success');
    setSecureActionModal({ isOpen: false, action: '', resourceName: '', resourceType: '' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header with Multi-Cloud Toggle and Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold mb-2">Cloud Resources</h1>
          <p className="text-muted-foreground">Manage and optimize your cloud infrastructure</p>
        </div>
        <div className="flex items-center space-x-4">
          <MultiCloudToggle 
            currentProvider={state.currentProvider}
            onProviderChange={handleProviderChange}
          />
          <RealTimeRefreshButton 
            onRefresh={handleRefresh}
            currentProvider={state.currentProvider}
          />
        </div>
      </div>

      {/* Enhanced Resources Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <ResourcesTableEnhanced
          currentProvider={state.currentProvider}
          onSecureAction={handleSecureAction}
          onShowToast={onShowToast}
        />
      </motion.div>

      {/* Secure Action Modal */}
      <SecureActionModal
        isOpen={secureActionModal.isOpen}
        onClose={() => setSecureActionModal({ isOpen: false, action: '', resourceName: '', resourceType: '' })}
        action={secureActionModal.action}
        resourceName={secureActionModal.resourceName}
        resourceType={secureActionModal.resourceType}
        onConfirm={handleSecureActionConfirm}
      />
    </div>
  );
}
