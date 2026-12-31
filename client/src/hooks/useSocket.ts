/**
 * @module hooks/useSocket
 * @description Hook returning the active SocketContext value with provider boundary validation.
 */
import { useContext } from 'react';
import { SocketContext } from '../context/SocketContext';

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
