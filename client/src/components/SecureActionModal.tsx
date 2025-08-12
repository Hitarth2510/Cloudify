import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertTriangle, Shield, Key } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface SecureActionModalProps {
  isOpen: boolean;
  onClose: () => void;
  action: string;
  resourceName: string;
  resourceType: string;
  onConfirm: () => void;
}

export function SecureActionModal({ 
  isOpen, 
  onClose, 
  action, 
  resourceName, 
  resourceType, 
  onConfirm 
}: SecureActionModalProps) {
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleConfirm = async () => {
    if (!twoFactorCode.trim()) {
      return;
    }

    setIsLoading(true);
    
    // Simulate 2FA verification delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    setIsLoading(false);
    onConfirm();
    onClose();
    setTwoFactorCode('');
  };

  const handleClose = () => {
    setTwoFactorCode('');
    onClose();
  };

  const getActionColor = (action: string) => {
    switch (action.toLowerCase()) {
      case 'stop':
      case 'delete':
        return 'text-red-600 dark:text-red-400';
      case 'resize':
      case 'modify':
        return 'text-yellow-600 dark:text-yellow-400';
      case 'start':
      case 'create':
        return 'text-green-600 dark:text-green-400';
      default:
        return 'text-blue-600 dark:text-blue-400';
    }
  };

  const getActionIcon = (action: string) => {
    switch (action.toLowerCase()) {
      case 'stop':
        return '⏹️';
      case 'start':
        return '▶️';
      case 'resize':
        return '📏';
      case 'delete':
        return '🗑️';
      default:
        return '⚙️';
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <Dialog open={isOpen} onOpenChange={handleClose}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center space-x-2">
                <Shield className="h-5 w-5 text-primary" />
                <span>Secure Action Confirmation</span>
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  This action requires 2FA confirmation for security.
                </AlertDescription>
              </Alert>

              <div className="bg-muted/50 p-4 rounded-lg">
                <div className="flex items-center space-x-3 mb-2">
                  <span className="text-2xl">{getActionIcon(action)}</span>
                  <div>
                    <p className="font-medium">
                      Are you sure you want to{' '}
                      <span className={`font-bold ${getActionColor(action)}`}>
                        {action.toLowerCase()}
                      </span>
                      {' '}this resource?
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {resourceType}: <code className="bg-muted px-1 rounded">{resourceName}</code>
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="twofa" className="flex items-center space-x-2">
                  <Key className="h-4 w-4" />
                  <span>2FA Code (Mock)</span>
                </Label>
                <Input
                  id="twofa"
                  type="text"
                  placeholder="Enter any code to proceed..."
                  value={twoFactorCode}
                  onChange={(e) => setTwoFactorCode(e.target.value)}
                  className="font-mono text-center text-lg tracking-widest"
                  maxLength={6}
                />
                <p className="text-xs text-muted-foreground">
                  💡 For demo purposes, enter any value to proceed
                </p>
              </div>
            </div>

            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={handleClose} disabled={isLoading}>
                Cancel
              </Button>
              <Button
                onClick={handleConfirm}
                disabled={!twoFactorCode.trim() || isLoading}
                className={`${getActionColor(action)} bg-current hover:bg-current/90`}
              >
                {isLoading ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="mr-2"
                  >
                    ⏳
                  </motion.div>
                ) : null}
                {isLoading ? 'Verifying...' : `Confirm ${action}`}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </AnimatePresence>
  );
}