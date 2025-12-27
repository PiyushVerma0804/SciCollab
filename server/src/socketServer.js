import { Server } from 'socket.io';

const setupSocketServer = (server) => {
  const io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
      credentials: true
    },
    transports: ['websocket', 'polling']
  });

  console.log('Socket.IO server initialized');

  return { io };
};

export default setupSocketServer;
