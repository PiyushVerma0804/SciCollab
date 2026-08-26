import { Server } from 'socket.io';

const setupSocketServer = (server, corsOriginChecker) => {
  const io = new Server(server, {
    cors: {
      origin: corsOriginChecker || function (origin, callback) {
        callback(null, true);
      },
      methods: ['GET', 'POST'],
      credentials: true
    },
    transports: ['websocket', 'polling']
  });

  return { io };
};

export default setupSocketServer;

