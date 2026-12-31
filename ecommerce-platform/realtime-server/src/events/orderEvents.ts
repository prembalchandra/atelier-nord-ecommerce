import type { Server, Socket } from 'socket.io';

export type OrderStatus =
  | 'confirmed'
  | 'packed'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export interface OrderUpdatePayload {
  orderId: string | number;
  orderNumber: string;
  orderStatus: OrderStatus;
  paymentStatus?: string;
  statusHistory?: Array<{ status: string; timestamp: string; note?: string }>;
  estimatedDelivery?: string;
  trackingNumber?: string;
  updatedAt?: string;
}

export function registerOrderEvents(io: Server, socket: Socket): void {
  socket.on('order:join', (orderId: string) => {
    if (!orderId || typeof orderId !== 'string') return;
    socket.join(`order:${orderId}`);
  });

  socket.on('order:leave', (orderId: string) => {
    if (!orderId || typeof orderId !== 'string') return;
    socket.leave(`order:${orderId}`);
  });

  socket.on('cart:sync', (payload: { sessionId: string; itemCount: number }) => {
    if (!payload?.sessionId) return;
    socket.to(`cart:${payload.sessionId}`).emit('cart:synced', payload);
  });

  socket.on('cart:join', (sessionId: string) => {
    if (!sessionId || typeof sessionId !== 'string') return;
    socket.join(`cart:${sessionId}`);
  });

  // Allow demo/admin status transition testing over Socket.io when triggered intentionally
  socket.on('order:simulate-next', (payload: { orderNumber: string; nextStatus: OrderStatus }) => {
    if (!payload?.orderNumber || !payload?.nextStatus) return;
    broadcastOrderUpdate(io, {
      orderId: payload.orderNumber,
      orderNumber: payload.orderNumber,
      orderStatus: payload.nextStatus,
      updatedAt: new Date().toISOString(),
    });
  });
}

export function broadcastOrderUpdate(io: Server, payload: OrderUpdatePayload): void {
  const enriched = {
    ...payload,
    updatedAt: payload.updatedAt || new Date().toISOString(),
  };
  if (payload.orderNumber) {
    io.to(`order:${payload.orderNumber}`).emit('order:updated', enriched);
  }
  if (payload.orderId && String(payload.orderId) !== payload.orderNumber) {
    io.to(`order:${String(payload.orderId)}`).emit('order:updated', enriched);
  }
  io.emit('order:activity', {
    orderNumber: payload.orderNumber,
    orderStatus: payload.orderStatus,
    updatedAt: enriched.updatedAt,
  });
}
