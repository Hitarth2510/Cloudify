import { createContext, useContext, useReducer, ReactNode } from 'react';
import { AppState, CloudProvider, User } from '@/types';
import { mockUser } from '@/lib/mockData';

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  triggerScenario: (scenario: 'idle-ec2' | 'oversized-db' | 'budget-alert') => void;
}

type AppAction =
  | { type: 'SET_USER'; payload: any | null }
  | { type: 'SET_PROVIDER'; payload: CloudProvider }
  | { type: 'SET_CURRENT_PROVIDER'; payload: string }
  | { type: 'TOGGLE_OPTIMIZATIONS' }
  | { type: 'TOGGLE_THEME' }
  | { type: 'SET_AUTHENTICATED'; payload: boolean }
  | { type: 'SET_CLOUD_API_CONNECTED'; payload: boolean }
  | { type: 'SHOW_AUTH_MODAL'; payload: boolean }
  | { type: 'SHOW_ONBOARDING_MODAL'; payload: boolean }
  | { type: 'TRIGGER_SCENARIO'; payload: { scenario: 'idle-ec2' | 'oversized-db' | 'budget-alert'; timestamp: number } };

const initialState: AppState = {
  user: null,
  currentProvider: 'all',
  optimizationsApplied: false,
  isDarkMode: false,
  isAuthenticated: false,
  cloudApiConnected: false,
  showAuthModal: true,
  showOnboardingModal: false,
  lastScenario: null,
};

const AppContext = createContext<AppContextType | undefined>(undefined);

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.payload };
    case 'SET_PROVIDER':
      return { ...state, currentProvider: action.payload };
    case 'SET_CURRENT_PROVIDER':
      return { ...state, currentProvider: action.payload as CloudProvider };
    case 'TOGGLE_OPTIMIZATIONS':
      return { ...state, optimizationsApplied: !state.optimizationsApplied };
    case 'TOGGLE_THEME':
      return { ...state, isDarkMode: !state.isDarkMode };
    case 'SET_AUTHENTICATED':
      return { 
        ...state, 
        isAuthenticated: action.payload
      };
    case 'SET_CLOUD_API_CONNECTED':
      return { 
        ...state, 
        cloudApiConnected: action.payload
      };
    case 'SHOW_AUTH_MODAL':
      return { ...state, showAuthModal: action.payload };
    case 'SHOW_ONBOARDING_MODAL':
      return { ...state, showOnboardingModal: action.payload };
    case 'TRIGGER_SCENARIO':
      return { ...state, lastScenario: action.payload };
    default:
      return state;
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const triggerScenario = (scenario: 'idle-ec2' | 'oversized-db' | 'budget-alert') => {
    dispatch({ 
      type: 'TRIGGER_SCENARIO', 
      payload: { scenario, timestamp: Date.now() } 
    });
  };

  return (
    <AppContext.Provider value={{ state, dispatch, triggerScenario }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}
