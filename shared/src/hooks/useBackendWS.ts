import { useEffect, useRef } from 'react';
import { useTrackingStore } from '../store/trackingSlice';
import { WebSocketMessage, TrackingFrame } from '../types/events';

export const useBackendWS = () => {
  const wsRef = useRef<WebSocket | null>(null);
  const updateFrame = useTrackingStore((state) => state.updateFrame);
  const setConnected = useTrackingStore((state) => state.setConnected);
  const reconnectAttempts = useRef(0);
  const MAX_RECONNECT_ATTEMPTS = 100;
  const RECONNECT_DELAY = 1000;

  useEffect(() => {
    const connectWebSocket = () => {
      try {
        wsRef.current = new WebSocket('ws://127.0.0.1:9842/ws');

        wsRef.current.onopen = () => {
          console.log('WebSocket connected');
          reconnectAttempts.current = 0;
          setConnected(true);
        };

        wsRef.current.onmessage = (event) => {
          try {
            const message: WebSocketMessage<TrackingFrame> = JSON.parse(event.data);
            if (message.type === 'tracking_frame') {
              updateFrame(message.payload);
            }
          } catch (error) {
            console.error('Failed to parse WebSocket message:', error);
          }
        };

        wsRef.current.onerror = (error) => {
          console.error('WebSocket error:', error);
        };

        wsRef.current.onclose = () => {
          console.log('WebSocket closed, attempting to reconnect...');
          setConnected(false);
          if (reconnectAttempts.current < MAX_RECONNECT_ATTEMPTS) {
            reconnectAttempts.current++;
            setTimeout(connectWebSocket, RECONNECT_DELAY);
          }
        };
      } catch (error) {
        console.error('Failed to connect WebSocket:', error);
      }
    };

    connectWebSocket();

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [updateFrame]);

  return wsRef.current;
};
