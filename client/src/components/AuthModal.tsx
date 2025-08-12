import { useState } from 'react';
import { motion } from 'framer-motion';
import { Cloud } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAppContext } from '@/contexts/AppContext';

export function AuthModal() {
  const { state, dispatch } = useAppContext();
  const [email, setEmail] = useState('demo@cloudify.com');
  const [password, setPassword] = useState('demo123');

  if (!state.showAuthModal) return null;

  const handleAuth = () => {
    dispatch({ type: 'SET_AUTHENTICATED', payload: true });
    dispatch({ type: 'SHOW_AUTH_MODAL', payload: false });
    dispatch({ type: 'SHOW_ONBOARDING_MODAL', payload: true });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
      <motion.div
        initial={{ scale: 0.3, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="bg-white dark:bg-slate-800 rounded-xl p-8 max-w-md w-full mx-4"
      >
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
            <Cloud className="text-white text-2xl" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Welcome to Cloudify</h2>
          <p className="text-slate-600 dark:text-slate-400">Smart Cloud Cost Optimization</p>
        </div>
        
        <div className="space-y-4">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
            />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
            />
          </div>
          <Button onClick={handleAuth} className="w-full">
            Sign In
          </Button>
          <p className="text-center text-sm text-slate-600 dark:text-slate-400">
            New to Cloudify? <span className="text-primary cursor-pointer hover:underline">Create an account</span>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
