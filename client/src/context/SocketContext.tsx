/**
 * @module context/SocketContext
 * @description React context managing the Socket.IO client connection and post room subscriptions.
 */
import React, { createContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import logger from '../utils/logger';

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  joinPost: (postId: string) => void;
  leavePost: (postId: string) => void;
  joinUserRoom: (userId: string) => void;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

interface SocketProviderProps {
  children: React.ReactNode;
}

export const SocketProvider: React.FC<SocketProviderProps> = ({ children }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Create socket connection
    const serverUrl =
      import.meta.env.VITE_SERVER_URL2 ||
      import.meta.env.VITE_SERVER_URL?.replace(/\/api\/?$/, '') ||
      'http://localhost:5000';
    // console.log('Connecting to Socket.IO server:', serverUrl);
    
    const newSocket = io(serverUrl, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000
    });

    // Connection event handlers
    newSocket.on('connect', () => {
      logger.debug('Connected to Socket.IO server');
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      logger.debug('Disconnected from Socket.IO server');
      setIsConnected(false);
    });

    newSocket.on('connect_error', (error) => {
      logger.error('Socket.IO connection error:', error.message);
      setIsConnected(false);
    });

    newSocket.on('reconnect_attempt', (attemptNumber) => {
      logger.debug(`Socket.IO reconnection attempt ${attemptNumber}`);
    });

    newSocket.on('reconnect_failed', () => {
      logger.error('Socket.IO reconnection failed');
    });

    setSocket(newSocket);

    // Cleanup on unmount
    return () => {
      newSocket.close();
    };
  }, []);

  const joinPost = (postId: string) => {
    if (socket && isConnected) {
      socket.emit('join-post', postId);
    }
  };

  const leavePost = (postId: string) => {
    if (socket && isConnected) {
      socket.emit('leave-post', postId);
    }
  };

  const joinUserRoom = (userId: string) => {
    if (socket && isConnected && userId) {
      socket.emit('join-user', userId);
    }
  };

  const value: SocketContextType = {
    socket,
    isConnected,
    joinPost,
    leavePost,
    joinUserRoom,
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

export { SocketContext };

