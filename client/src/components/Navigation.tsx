import { Cloud, Moon, Sun, User, BarChart3, Server, Lightbulb, TrendingUp, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAppContext } from '@/contexts/AppContext';
import { CloudProvider } from '@/types';

interface NavigationProps {
  currentPage: string;
  onPageChange: (page: string) => void;
}

export function Navigation({ currentPage, onPageChange }: NavigationProps) {
  const { state, dispatch } = useAppContext();

  const navItems = [
    { id: 'dashboard', label: 'Overview', icon: BarChart3 },
    { id: 'resources', label: 'Resources', icon: Server },
    { id: 'suggestions', label: 'Suggestions', icon: Lightbulb },
    { id: 'alerts', label: 'Forecasts', icon: TrendingUp },
    { id: 'settings', label: 'Settings', icon: Bell },
  ];

  const handleProviderChange = (provider: CloudProvider) => {
    dispatch({ type: 'SET_PROVIDER', payload: provider });
  };

  const handleThemeToggle = () => {
    dispatch({ type: 'TOGGLE_THEME' });
  };

  return (
    <nav className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center mr-3">
                <Cloud className="text-white" size={20} />
              </div>
              <span className="text-xl font-bold">CloudPilot AI</span>
            </div>
            <div className="ml-10 flex space-x-8">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => onPageChange(item.id)}
                    className={`flex items-center space-x-2 px-3 py-2 text-sm font-medium transition-all duration-200 ${
                      currentPage === item.id
                        ? 'text-primary border-b-2 border-primary'
                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:scale-105'
                    }`}
                  >
                    <Icon size={16} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <Select value={state.currentProvider} onValueChange={handleProviderChange}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Providers</SelectItem>
                <SelectItem value="aws">AWS</SelectItem>
                <SelectItem value="gcp">GCP</SelectItem>
                <SelectItem value="azure">Azure</SelectItem>
              </SelectContent>
            </Select>
            
            <Button
              variant="outline"
              size="icon"
              onClick={handleThemeToggle}
            >
              {state.isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            
            <span className="text-sm text-slate-600 dark:text-slate-400">
              Last updated: 2 min ago
            </span>
            
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
              <User className="text-white" size={16} />
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
