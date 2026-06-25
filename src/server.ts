import http from 'http';
import express from 'express';
import cookieParser from 'cookie-parser';
import { Server as SocketServer } from 'socket.io';
import { env } from './config/env';
import { connectDB } from './config/db';
import { initSocket } from './config/socket';
import { errorHandler } from './middleware/error';
import { notFound } from './middleware/notFound';
import { startScheduler } from './jobs/scheduler';
// Routes
import authRoutes      from './modules/auth/auth.routes';
import branchRoutes    from './modules/branches/branches.routes';
import pricingRoutes   from './modules/pricing/pricing.routes';
import bookingRoutes   from './modules/bookings/bookings.routes';
import posRoutes       from './modules/pos/pos.routes';
import memberRoutes    from './modules/members/members.routes';
import inventoryRoutes from './modules/inventory/inventory.routes';
import staffRoutes     from './modules/staff/staff.routes';
import alertRoutes     from './modules/alerts/alerts.routes';
import reportRoutes    from './modules/reports/reports.routes';
import zoneRoutes      from './modules/zones/zones.routes';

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
app.use(cookieParser());

app.use((req, _res, next) => {
  if (env.NODE_ENV !== 'test') {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  }
  next();
});

// ─── Health ──────────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), payment_provider: env.PAYMENT_PROVIDER });
});

// ─── API routes ──────────────────────────────────────────────────────────────
app.use('/auth',      authRoutes);       // Phase 3
app.use('/branches',  branchRoutes);     // Phase 4
app.use('/pricing',   pricingRoutes);    // Phase 5
app.use('/bookings',  bookingRoutes);    // Phase 6
app.use('/pos',       posRoutes);        // Phase 7
app.use('/members',   memberRoutes);     // Phase 8
app.use('/inventory', inventoryRoutes);  // Phase 9
app.use('/staff',     staffRoutes);      // Phase 10
app.use('/alerts',    alertRoutes);      // Phase 11
app.use('/reports',   reportRoutes);     // Phase 12
app.use('/zones',     zoneRoutes);       // Phase 13

// ─── 404 + Error handling ────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ─── Start ───────────────────────────────────────────────────────────────────
async function start(): Promise<void> {
  await connectDB();
  startScheduler();
  httpServer.listen(env.PORT, () => {
    console.log(`[Server] PlayHub API running on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  });
}

start().catch((err) => {
  console.error('[Server] Fatal startup error:', err);
  process.exit(1);
});

export { io };
