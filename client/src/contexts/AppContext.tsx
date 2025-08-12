import { createContext, useContext, useReducer, ReactNode } from 'react';
import { AppState, CloudProvider, User } from '@/types';
import { mockUser } from '@/lib/mockData';

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}

type AppAction =
  | { type: 'SET_USER'; payload: User | null }
  | { type: 'SET_PROVIDER'; payload: CloudProvider }
  | { type: 'TOGGLE_OPTIMIZATIONS' }
  | { type: 'TOGGLE_THEME' }
  | { type: 'SET_AUTHENTICATED'; payload: boolean }
  | { type: 'SHOW_AUTH_MODAL'; payload: boolean }
  | { type: 'SHOW_ONBOARDING_MODAL'; payload: boolean };

const initialState: AppState = {
  user: null,
  currentProvider: 'all',
  optimizationsApplied: false,
  isDarkMode: false,
  isAuthenticated: false,
  showAuthModal: true,
  showOnboardingModal: false,
};

const AppContext = createContext<AppContextType | undefined>(undefined);

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.payload };
    case 'SET_PROVIDER':
      return { ...state, currentProvider: action.payload };
    case 'TOGGLE_OPTIMIZATIONS':
      return { ...state, optimizationsApplied: !state.optimizationsApplied };
    case 'TOGGLE_THEME':
      return { ...state, isDarkMode: !state.isDarkMode };
    case 'SET_AUTHENTICATED':
      return { 
        ...state, 
        isAuthenticated: action.payload,
        user: action.payload ? mockUser : null 
      };
    case 'SHOW_AUTH_MODAL':
      return { ...state, showAuthModal: action.payload };
    case 'SHOW_ONBOARDING_MODAL':
      return { ...state, showOnboardingModal: action.payload };
    default:
      return state;
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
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
