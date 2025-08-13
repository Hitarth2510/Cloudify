import { useState, useEffect, useRef } from 'react';

export interface SupabaseMetricPoint {
  timestamp: number;
  cpu: number;
  memory: number;
  cost: number;
  provider: string;
}

export interface SupabaseInstance {
  id: string;
  provider: 'aws' | 'gcp' | 'azure';
  cpu: number;
  memory: number;
  network: {
    in: number;
    out: number;
  };
  cost: number;
  state: 'running' | 'stopped' | 'terminated';
}

export interface SupabaseStreamData {
  timestamp: number;
  points: SupabaseMetricPoint[];
  instances: SupabaseInstance[];
}

export function useSupabaseStream(userId?: string) {
  const [isConnected, setIsConnected] = useState(false);
  const [isReconnecting, setIsReconnecting] = useState(false);
  const [streamError, setStreamError] = useState<string | null>(null);
  const [points, setPoints] = useState<SupabaseMetricPoint[]>([]);
  const [instances, setInstances] = useState<SupabaseInstance[]>([]);
  
  const eventSourceRef = useRef<EventSource | null>(null);
  const reconnectTimeoutRef = useRef<number | null>(null);
  const maxPointsRef = useRef(100); // Keep last 100 points for chart

  const cleanup = () => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
  };

  const connect = () => {
    if (!userId) {
      setStreamError('User ID required for streaming');
      return;
    }

    cleanup();
    setIsReconnecting(true);
    setStreamError(null);

    try {
      const eventSource = new EventSource(`/api/stream/supabase?userId=${encodeURIComponent(userId)}`);
      eventSourceRef.current = eventSource;

      eventSource.onopen = () => {
        console.log('✅ Supabase metrics stream connected');
        setIsConnected(true);
        setIsReconnecting(false);
        setStreamError(null);
      };

      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          if (data.error) {
            console.error('❌ Stream data error:', data.error);
            setStreamError(data.error);
            return;
          }

          if (data.connected) {
            // Initial connection confirmation
            return;
          }

          // Handle metrics data
          if (data.points && data.instances) {
            const streamData = data as SupabaseStreamData;
            
            // Update chart points (keep only recent data)
            setPoints(prev => {
              const newPoints = [...prev, ...streamData.points];
              return newPoints.slice(-maxPointsRef.current);
            });

            // Update instances table (replace with latest data)
            setInstances(streamData.instances);
          }
        } catch (error) {
          console.error('❌ Failed to parse stream data:', error);
          setStreamError('Failed to parse stream data');
        }
      };

      eventSource.onerror = (error) => {
        console.error('❌ Supabase stream error:', error);
        setIsConnected(false);
        setStreamError('Stream connection lost');

        // Attempt to reconnect after 3 seconds
        reconnectTimeoutRef.current = window.setTimeout(() => {
          if (!eventSourceRef.current || eventSourceRef.current.readyState === EventSource.CLOSED) {
            console.log('🔄 Attempting to reconnect...');
            connect();
          }
        }, 3000);
      };

    } catch (error) {
      console.error('❌ Failed to create EventSource:', error);
      setStreamError('Failed to connect to stream');
      setIsConnected(false);
      setIsReconnecting(false);
    }
  };

  // Auto-connect when userId is available
  useEffect(() => {
    if (userId) {
      connect();
    }
    return cleanup;
  }, [userId]);

  const reconnect = () => {
    connect();
  };

  return {
    isConnected,
    isReconnecting,
    streamError,
    points,
    instances,
    reconnect
  };
}