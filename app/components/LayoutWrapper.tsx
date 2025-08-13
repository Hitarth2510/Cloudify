'use client';

import { usePathname } from 'next/navigation';
import Navigation from './Navigation';

interface LayoutWrapperProps {
  children: React.ReactNode;
}

const PUBLIC_ROUTES = ['/login', '/signup'];

export default function LayoutWrapper({ children }: LayoutWrapperProps) {
  const pathname = usePathname();
  const isPublicRoute = PUBLIC_ROUTES.includes(pathname);

  if (isPublicRoute) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <main>{children}</main>
    </div>
  );
}
