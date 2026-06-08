import { useCallback, useEffect, useRef, useState } from 'react';
import type { ConnectionStatus } from '../types';

interface UseWebSocketOptions {
  url: string;
  sourceLanguage: string;
  targetLanguage: string;
  onMessage?: (data: unknown) => void;
  onError?: (error: string) => void;
}

export function useWebSocket(options: UseWebSocketOptions) {
  const { url, sourceLanguage, targetLanguage, onMessage, onError } = options;
  const [status, setStatus] = useState<ConnectionStatus>('disconnected');
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const maxReconnectAttempts = 5;
  const intentionalCloseRef = useRef(false);

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    intentionalCloseRef.current = false;
    setStatus('connecting');

    try {
      const wsUrl = `${url}?source=${sourceLanguage}&target=${targetLanguage}`;
      const ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        reconnectAttemptsRef.current = 0;
        setStatus('connected');
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          onMessage?.(data);
        } catch {
          // ignore
        }
      };

      ws.onclose = () => {
        setStatus('disconnected');
        if (
          !intentionalCloseRef.current &&
          reconnectAttemptsRef.current < maxReconnectAttempts
        ) {
          const delay = Math.min(
            1000 * 2 ** reconnectAttemptsRef.current,
            10000
          );
          reconnectAttemptsRef.current++;
          setTimeout(connect, delay);
        }
      };

      ws.onerror = () => {
        setStatus('error');
        onError?.('WebSocket connection error');
      };

      wsRef.current = ws;
    } catch {
      setStatus('error');
      onError?.('Failed to create WebSocket connection');
    }
  }, [url, sourceLanguage, targetLanguage, onMessage, onError]);

  const disconnect = useCallback(() => {
    intentionalCloseRef.current = true;
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setStatus('disconnected');
  }, []);

  const send = useCallback((data: ArrayBuffer | string) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(data);
    }
  }, []);

  useEffect(() => {
    return () => {
      intentionalCloseRef.current = true;
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, []);

  return { status, connect, disconnect, send };
}