import http from 'http';
import express from 'express';
import { Server as SocketServer } from 'socket.io';
import { env } from './config/env';
import { connectDB } from './config/db';
import { initSocket } from './config/socket';
import { errorHandler } from './middleware/error';
import { notFound } from './middleware/notFound';

const app = express();
const httpServer = http.createServer(app);

// ─── Socket.io ───────────────────────────────────────────────────────────────
const io = new SocketServer(httpServer, {
  cors: {
    origin: env.CLIENT_ORIGIN,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});
initSocket(io);

io.on('connection', (socket) => {
  console.log(`[Socket] Client connected: ${socket.id}`);

  // Staff join their branch room so they receive live events
  socket.on('join:branch', (branchId: string) => {
    socket.join(`branch:${branchId}`);
  });

  socket.on('disconnect', () => {
    console.log(`[Socket] Client disconnected: ${socket.id}`);
  });
});

// ─── Express middleware ───────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Basic request logger (replaces morgan to stay within approved deps)
app.use((req, _res, next) => {
  if (env.NODE_ENV !== 'test') {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  }
  next();
});

// ─── Health check ─────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    payment_provider: env.PAYMENT_PROVIDER,
  });
});

// ─── API routes (mounted per phase) ──────────────────────────────────────────
// Phase 3: auth
// Phase 4: branches
// Phase 5: pricing
// Phase 6: bookings
// Phase 7: pos
// Phase 8: members / subscriptions / loyalty
// Phase 9: inventory
// Phase 10: staff
// Phase 11: jobs / alerts
// Phase 12: reports

// ─── 404 + Error handling ─────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ─── Start ────────────────────────────────────────────────────────────────────
async function start(): Promise<void> {
  await connectDB();
  httpServer.listen(env.PORT, () => {
    console.log(
      `[Server] PlayHub API running on http://localhost:${env.PORT} (${env.NODE_ENV})`
    );
  });
}

start().catch((err) => {
  console.error('[Server] Fatal startup error:', err);
  process.exit(1);
});

export { io };
