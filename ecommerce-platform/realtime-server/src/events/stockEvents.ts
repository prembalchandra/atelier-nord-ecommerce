import type { Server, Socket } from 'socket.io';

export interface StockUpdatePayload {
  productId: string | number;
  slug: string;
  sku: string;
  title?: string;
  stockQuantity: number;
  price?: number;
  discountPrice?: number | null;
  updatedAt?: string;
}

const roomViewerCounts = new Map<string, number>();

export function registerStockEvents(io: Server, socket: Socket): void {
  socket.on('product:join', (slug: string) => {
    if (!slug || typeof slug !== 'string') return;
    const room = `product:${slug}`;
    socket.join(room);

    const count = (roomViewerCounts.get(room) || 0) + 1;
    roomViewerCounts.set(room, count);
    io.to(room).emit('product:viewers', { slug, count });
  });

  socket.on('product:leave', (slug: string) => {
    if (!slug || typeof slug !== 'string') return;
    const room = `product:${slug}`;
    socket.leave(room);

    const count = Math.max(0, (roomViewerCounts.get(room) || 1) - 1);
    roomViewerCounts.set(room, count);
    io.to(room).emit('product:viewers', { slug, count });
  });

  socket.on('flash-sale:join', () => {
    socket.join('flash-sale');
    const size = io.sockets.adapter.rooms.get('flash-sale')?.size || 1;
    io.to('flash-sale').emit('flash-sale:viewers', { count: size });
  });

  socket.on('disconnecting', () => {
    for (const room of socket.rooms) {
      if (room.startsWith('product:')) {
        const slug = room.replace('product:', '');
        const count = Math.max(0, (roomViewerCounts.get(room) || 1) - 1);
        roomViewerCounts.set(room, count);
        io.to(room).emit('product:viewers', { slug, count });
      }
      if (room === 'flash-sale') {
        const size = Math.max(0, (io.sockets.adapter.rooms.get('flash-sale')?.size || 1) - 1);
        io.to('flash-sale').emit('flash-sale:viewers', { count: size });
      }
    }
  });
}

export function broadcastStockUpdate(io: Server, payload: StockUpdatePayload): void {
  const enriched = {
    ...payload,
    updatedAt: payload.updatedAt || new Date().toISOString(),
  };
  io.emit('stock:updated', enriched);
  if (payload.slug) {
    io.to(`product:${payload.slug}`).emit('stock:updated', enriched);
  }
}
