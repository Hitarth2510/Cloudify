import { useEffect } from 'react';
import { useAppContext } from '@/contexts/AppContext';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { state } = useAppContext();

  useEffect(() => {
    const root = document.documentElement;
    if (state.isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.isDarkMode]);

  return <>{children}</>;
}
