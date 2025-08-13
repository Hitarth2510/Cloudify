import { useState } from 'react';
import { AppProvider } from '@/contexts/AppContext';
import { ThemeProvider } from '@/components/ThemeProvider';
import { Login } from '@/pages/Login';
import ConnectPage from '@/pages/ConnectPage';
import { Navigation } from '@/components/Navigation';
import { Dashboard } from '@/pages/Dashboard';
import { Resources } from '@/pages/Resources';
import { Suggestions } from '@/pages/Suggestions';
import { Alerts } from '@/pages/Alerts';
import { Settings } from '@/pages/Settings';
import { ToastContainer, useToasts } from '@/components/ToastNotification';
import ServiceNotification from '@/components/ServiceNotification';
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAppContext } from '@/contexts/AppContext';

function AppContent() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const { toasts, addToast, removeToast } = useToasts();
  const { state } = useAppContext();

  // Handle authentication flow
  if (!state.isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <Login onShowToast={addToast} />
        <ToastContainer toasts={toasts} onRemove={removeToast} />
      </div>
    );
  }

  // Handle cloud API connection flow
  if (!state.cloudApiConnected) {
    return (
      <div className="min-h-screen bg-background">
        <ConnectPage onShowToast={addToast} />
        <ToastContainer toasts={toasts} onRemove={removeToast} />
      </div>
    );
  }

  // Main dashboard flow
  const renderPage = () => {
    const pageProps = { onShowToast: addToast };
    
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard {...pageProps} />;
      case 'resources':
        return <Resources {...pageProps} />;
      case 'suggestions':
        return <Suggestions {...pageProps} />;
      case 'alerts':
        return <Alerts {...pageProps} />;
      case 'settings':
        return <Settings {...pageProps} />;
      default:
        return <Dashboard {...pageProps} />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation currentPage={currentPage} onPageChange={setCurrentPage} />
      <main>{renderPage()}</main>
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      <ServiceNotification />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppProvider>
          <ThemeProvider>
            <AppContent />
            <Toaster />
          </ThemeProvider>
        </AppProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
