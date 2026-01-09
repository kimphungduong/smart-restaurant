import { useCallback, useEffect, useMemo, useState } from 'react';
import { Socket } from 'socket.io-client';
import { socketService } from '@/services/socket.service';

export function useSocket() {
  const [isConnected, setIsConnected] = useState(false);

  const socket = useMemo(() => socketService.connect(), []);

  useEffect(() => {
    const handleConnect = () => setIsConnected(true);
    const handleDisconnect = () => setIsConnected(false);

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);

    // Set initial connection state
    setIsConnected(socket.connected);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
    };
  }, [socket]);

  const emit = useCallback(
    (event: string, data: any) => {
      socket?.emit(event, data);
    },
    [socket]
  );

  const on = useCallback(
    (event: string, callback: (data: any) => void) => {
      socket?.on(event, callback);
      return () => {
        socket?.off(event, callback);
      };
    },
    [socket]
  );

  const joinRoom = useCallback((room: string) => {
    socketService.joinRoom(room);
  }, []);

  return { socket, isConnected, emit, on, joinRoom };
}
