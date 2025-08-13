import { useState, useEffect, useCallback, useRef } from 'react';
import { StreamEnvelope, MetricPoint, Instance } from '@shared/schema';

export type ScenarioType = 'steady' | 'spiky' | 'idle';

interface UseMetricsStreamOptions {
  scenario?: ScenarioType;
  maxPoints?: number;
  autoReconnect?: boolean;
}

interface UseMetricsStreamReturn {
  points: MetricPoint[];
  instances: Instance[];
  isConnected: boolean;
  isReconnecting: boolean;
  lastUpdate: number | null;
  error: string | null;
  setScenario: (scenario: ScenarioType) => void;
  reconnect: () => void;
}

const useMetricsStream = (options: UseMetricsStreamOptions = {}): UseMetricsStreamReturn => {
  const { 
    scenario = 'steady', 
    maxPoints = 60, 
    autoReconnect = true 
  } = options;

  const [points, setPoints] = useState<MetricPoint[]>([]);
  const [instances, setInstances] = useState<Instance[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isReconnecting, setIsReconnecting] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentScenario, setCurrentScenario] = useState<ScenarioType>(scenario);

  const eventSourceRef = useRef<EventSource | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const maxReconnectAttempts = 5;

  const connect = useCallback(() => {
    // Close existing connection
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    setError(null);

    const url = `/api/metrics/stream?scenario=${currentScenario}`;
    const eventSource = new EventSource(url);
    eventSourceRef.current = eventSource;

    eventSource.onopen = () => {
      console.log('✅ Metrics stream connected');
      setIsConnected(true);
      setIsReconnecting(false);
      setError(null);
      reconnectAttemptsRef.current = 0;
    };

    eventSource.onmessage = (event) => {
      try {
        const envelope: StreamEnvelope = JSON.parse(event.data);
        
        setPoints(envelope.points.slice(-maxPoints)); // Keep only last N points
        setInstances(envelope.instances);
        setLastUpdate(Date.now());
        setError(null);
      } catch (err) {
        console.error('Failed to parse metrics data:', err);
        setError('Failed to parse streaming data');
      }
    };

    eventSource.addEventListener('error', (event: any) => {
      try {
        const errorData = JSON.parse(event.data);
        setError(errorData.message || 'Stream error occurred');
      } catch {
        setError('Connection error occurred');
      }
    });

    eventSource.addEventListener('ping', () => {
      // Keep-alive ping, no action needed
    });

    eventSource.onerror = (event) => {
      console.error('❌ Metrics stream error:', event);
      setIsConnected(false);
      
      if (eventSource.readyState === EventSource.CLOSED) {
        if (autoReconnect && reconnectAttemptsRef.current < maxReconnectAttempts) {
          setIsReconnecting(true);
          const delay = Math.min(1000 * Math.pow(2, reconnectAttemptsRef.current), 10000);
          
          reconnectTimeoutRef.current = setTimeout(() => {
            console.log(`🔄 Attempting to reconnect... (${reconnectAttemptsRef.current + 1}/${maxReconnectAttempts})`);
            reconnectAttemptsRef.current++;
            connect();
          }, delay);
        } else {
          setError('Connection lost. Please refresh to reconnect.');
          setIsReconnecting(false);
        }
      }
    };
  }, [currentScenario, maxPoints, autoReconnect]);

  const disconnect = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
    
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    setIsConnected(false);
    setIsReconnecting(false);
  }, []);

  const reconnect = useCallback(() => {
    disconnect();
    reconnectAttemptsRef.current = 0;
    connect();
  }, [disconnect, connect]);

  const setScenario = useCallback((newScenario: ScenarioType) => {
    if (newScenario !== currentScenario) {
      setCurrentScenario(newScenario);
      // Connection will be reestablished via useEffect
    }
  }, [currentScenario]);

  // Connect on mount and scenario change
  useEffect(() => {
    connect();
    return disconnect;
  }, [connect, disconnect]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  return {
    points,
    instances,
    isConnected,
    isReconnecting,
    lastUpdate,
    error,
    setScenario,
    reconnect,
  };
};



export default useMetricsStream;