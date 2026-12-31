import 'dotenv/config';
import http from 'node:http';
import express from 'express';
import cors from 'cors';
import { Server } from 'socket.io';
import { broadcastStockUpdate, registerStockEvents } from './events/stockEvents';
import { broadcastOrderUpdate, registerOrderEvents } from './events/orderEvents';

const PORT = Number(process.env.PORT || 4001);
const WEBHOOK_SECRET = process.env.REALTIME_WEBHOOK_SECRET || '';
const ALLOWED_ORIGINS = (process.env.CORS_ORIGINS || 'http://localhost:3000,http://127.0.0.1:3000')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

const app = express();
app.use(cors({ origin: ALLOWED_ORIGINS, credentials: true }));
app.use(express.json({ limit: '1mb' }));

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: ALLOWED_ORIGINS,
    methods: ['GET', 'POST'],
    credentials: true,
  },
  transports: ['websocket', 'polling'],
});

io.on('connection', (socket) => {
  registerStockEvents(io, socket);
  registerOrderEvents(io, socket);
  io.emit('presence:count', { activeUsers: io.engine.clientsCount });

  socket.on('disconnect', () => {
    io.emit('presence:count', { activeUsers: io.engine.clientsCount });
  });
});

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    connections: io.engine.clientsCount,
    uptime: process.uptime(),
  });
});

/**
 * Webhook endpoint invoked by Strapi 5 lifecycle hooks (afterCreate / afterUpdate)
 */
app.post('/webhooks/strapi', (req, res) => {
  if (WEBHOOK_SECRET) {
    const incomingSecret = req.header('x-webhook-secret') || '';
    if (incomingSecret !== WEBHOOK_SECRET) {
      res.status(401).json({ error: 'Invalid webhook secret' });
      return;
    }
  }

  const { event, data, timestamp } = req.body || {};
  if (!event || !data) {
    res.status(400).json({ error: 'Missing event or data payload' });
    return;
  }

  if (event === 'stock.updated') {
    broadcastStockUpdate(io, { ...data, updatedAt: timestamp });
  } else if (event === 'order.updated' || event === 'order.created') {
    broadcastOrderUpdate(io, { ...data, updatedAt: timestamp });
  } else {
    io.emit(event, { ...data, updatedAt: timestamp });
  }

  res.json({ received: true, event });
});

/**
 * Lightweight broadcast endpoint for local stock reservation after checkout
 */
app.post('/events/stock', (req, res) => {
  const { slug, sku, productId, stockQuantity } = req.body || {};
  if (!slug || typeof stockQuantity !== 'number') {
    res.status(400).json({ error: 'slug and numeric stockQuantity are required' });
    return;
  }
  broadcastStockUpdate(io, { productId: productId || slug, slug, sku: sku || slug, stockQuantity });
  res.json({ broadcasted: true });
});

server.listen(PORT, () => {
  console.log(`[realtime-server] Socket.io listening on http://localhost:${PORT}`);
});
