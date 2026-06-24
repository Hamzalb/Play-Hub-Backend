import { Server } from 'socket.io';

let _io: Server;

export function initSocket(io: Server): void {
  _io = io;
}

export function getIO(): Server {
  if (!_io) throw new Error('[Socket] Socket.io not initialized');
  return _io;
}
