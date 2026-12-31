'use client';

import { io, type Socket } from 'socket.io-client';

let socketInstance: Socket | null = null;

export function getSocket(): Socket {
  if (!socketInstance) {
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:4001';
    socketInstance = io(wsUrl, {
      autoConnect: true,
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      reconnectionDelay: 1500,
    });
  }
  return socketInstance;
}
