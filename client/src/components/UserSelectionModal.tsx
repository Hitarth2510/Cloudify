import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Cloud, User, Building2, Shield, DollarSign } from 'lucide-react';
import { useAppContext } from '@/contexts/AppContext';
import { apiRequest } from '@/lib/queryClient';

interface SupabaseUser {
  id: string;
  name: string;
  email: string;
  company?: string;
  role: 'devops' | 'finance' | 'admin';
}

export function UserSelectionModal() {
  const { state, dispatch } = useAppContext();
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [useDemo, setUseDemo] = useState(true);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const { data: usersData, isLoading } = useQuery({
    queryKey: ['/api/supabase/demo-users'],
    enabled: state.showAuthModal,
  });

  const users = (usersData as any)?.users || [];

  // Auto-select first user if none selected
  useEffect(() => {
    if (users.length > 0 && !selectedUserId) {
      setSelectedUserId(users[0].id);
    }
  }, [users, selectedUserId]);

  if (!state.showAuthModal) return null;

  const handleSignIn = async () => {
    if (!selectedUserId) return;
    
    setIsAuthenticating(true);
    
    try {
      const response = await apiRequest('POST', '/api/supabase/auth', {
        userId: selectedUserId,
        useDemo
      });
      
      const result = await response.json();
      
      dispatch({ type: 'SET_USER', payload: result.user });
      dispatch({ type: 'SET_AUTHENTICATED', payload: true });
      dispatch({ type: 'SHOW_AUTH_MODAL', payload: false });
      
      if (useDemo) {
        dispatch({ type: 'SHOW_ONBOARDING_MODAL', payload: true });
      }
    } catch (error) {
      console.error('Authentication failed:', error);
    } finally {
      setIsAuthenticating(false);
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin': return <Shield className="w-4 h-4 text-purple-600" />;
      case 'finance': return <DollarSign className="w-4 h-4 text-green-600" />;
      case 'devops': return <User className="w-4 h-4 text-blue-600" />;
      default: return <User className="w-4 h-4 text-gray-600" />;
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'finance': return 'bg-green-100 text-green-800 border-green-200';
      case 'devops': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.2 }}
        className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center">
              <Cloud className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Welcome to Cloudify</h1>
              <p className="text-blue-100">Smart Cloud Cost Optimization Platform</p>
            </div>
          </div>
        </div>

        <div className="p-8">
          {/* Loading State */}
          {isLoading && (
            <div className="text-center py-8">
              <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-gray-600 dark:text-gray-400">Loading demo users...</p>
            </div>
          )}

          {/* User Selection */}
          {!isLoading && users.length > 0 && (
            <>
              <div className="mb-6">
                <h2 className="text-xl font-semibold mb-2">Select a Demo User</h2>
                <p className="text-gray-600 dark:text-gray-400">
                  Choose from our pre-configured demo users to explore the platform
                </p>
              </div>

              <div className="space-y-3 mb-6 max-h-64 overflow-y-auto">
                {users.map((user: SupabaseUser) => (
                  <Card
                    key={user.id}
                    className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                      selectedUserId === user.id
                        ? 'ring-2 ring-blue-600 bg-blue-50 dark:bg-blue-950/20'
                        : 'hover:bg-gray-50 dark:hover:bg-slate-800'
                    }`}
                    onClick={() => setSelectedUserId(user.id)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                            {user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                          </div>
                          <div>
                            <h3 className="font-semibold">{user.name}</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">{user.email}</p>
                            {user.company && (
                              <div className="flex items-center gap-1 mt-1">
                                <Building2 className="w-3 h-3 text-gray-500" />
                                <span className="text-sm text-gray-500">{user.company}</span>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={getRoleBadgeColor(user.role)}>
                            <div className="flex items-center gap-1">
                              {getRoleIcon(user.role)}
                              {user.role}
                            </div>
                          </Badge>
                          {selectedUserId === user.id && (
                            <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center">
                              <div className="w-2 h-2 bg-white rounded-full"></div>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Demo Data Option */}
              <div className="bg-gray-50 dark:bg-slate-800 rounded-lg p-4 mb-6">
                <div className="flex items-start gap-3">
                  <Checkbox
                    id="use-demo"
                    checked={useDemo}
                    onCheckedChange={(checked) => setUseDemo(checked === true)}
                    className="mt-0.5"
                  />
                  <div className="space-y-1">
                    <label
                      htmlFor="use-demo"
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                    >
                      Use demo data
                    </label>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Enable this to populate your dashboard with realistic cloud cost data for demonstration purposes.
                      This includes 2+ hours of historical metrics across AWS, GCP, and Azure.
                    </p>
                  </div>
                </div>
              </div>

              {/* Sign In Button */}
              <Button
                onClick={handleSignIn}
                disabled={!selectedUserId || isAuthenticating}
                className="w-full h-12 text-lg"
              >
                {isAuthenticating ? (
                  <>
                    <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                    Signing In...
                  </>
                ) : (
                  'Sign In & Continue'
                )}
              </Button>
            </>
          )}

          {/* No Users State */}
          {!isLoading && users.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-600 dark:text-gray-400 mb-4">No demo users available</p>
              <Button onClick={() => window.location.reload()} variant="outline">
                Retry
              </Button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}