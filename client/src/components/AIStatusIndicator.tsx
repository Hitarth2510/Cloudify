import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Brain, CheckCircle, XCircle, AlertCircle, RefreshCw } from 'lucide-react';

interface AIStatus {
  connected: boolean;
  provider: string;
  model: string;
  capabilities: string[];
  error?: string;
}

interface AIStatusIndicatorProps {
  className?: string;
  showDetails?: boolean;
}

export function AIStatusIndicator({ className = '', showDetails = false }: AIStatusIndicatorProps) {
  const { data: status, isLoading, error, refetch } = useQuery<AIStatus>({
    queryKey: ['/api/ai/status'],
    refetchInterval: 60000, // Check every minute
    staleTime: 30000
  });

  const getStatusIcon = () => {
    if (isLoading) return <RefreshCw className="w-4 h-4 animate-spin" />;
    if (error || !status?.connected) return <XCircle className="w-4 h-4 text-red-500" />;
    return <CheckCircle className="w-4 h-4 text-green-500" />;
  };

  const getStatusColor = () => {
    if (isLoading) return 'bg-blue-100 text-blue-800 border-blue-200';
    if (error || !status?.connected) return 'bg-red-100 text-red-800 border-red-200';
    return 'bg-green-100 text-green-800 border-green-200';
  };

  const getStatusText = () => {
    if (isLoading) return 'Checking...';
    if (error) return 'AI Offline';
    if (!status?.connected) return 'AI Disconnected';
    return 'AI Ready';
  };

  if (showDetails) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-blue-600" />
            AI Service Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span>Status:</span>
              <Badge className={getStatusColor()}>
                {getStatusIcon()}
                <span className="ml-1">{getStatusText()}</span>
              </Badge>
            </div>
            
            {status && (
              <>
                <div className="flex items-center justify-between">
                  <span>Provider:</span>
                  <span className="font-medium">{status.provider}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span>Model:</span>
                  <span className="font-mono text-sm">{status.model}</span>
                </div>
                
                <div>
                  <span className="block mb-2">Capabilities:</span>
                  <div className="space-y-1">
                    {status.capabilities.map((capability, index) => (
                      <div key={index} className="flex items-center gap-2 text-sm">
                        <CheckCircle className="w-3 h-3 text-green-500" />
                        {capability}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
            
            {(error || !status?.connected) && (
              <div className="text-red-600 text-sm">
                <AlertCircle className="w-4 h-4 inline mr-1" />
                {error ? 'Connection failed' : 'AI service unavailable'}
              </div>
            )}
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isLoading}
              className="w-full"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Check Status
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Badge className={`${getStatusColor()} ${className}`}>
      {getStatusIcon()}
      <span className="ml-1">{getStatusText()}</span>
    </Badge>
  );
}