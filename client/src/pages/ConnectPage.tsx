import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import CloudApiConnect from '@/components/CloudApiConnect';

export default function ConnectPage() {
  const [, setLocation] = useLocation();

  const handleConnectionComplete = () => {
    // After successful cloud connection, redirect to dashboard
    setLocation('/dashboard');
  };

  return <CloudApiConnect onComplete={handleConnectionComplete} />;
}