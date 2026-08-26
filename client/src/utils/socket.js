import { io } from 'socket.io-client';

export const getSocketUrl = () => {
  const envUrl = import.meta.env.VITE_SOCKET_URL || import.meta.env.VITE_API_URL;
  if (!envUrl) return 'http://localhost:5000';
  return envUrl.trim().replace(/\/api\/?$/, '').replace(/\/+$/, '');
};

const SOCKET_URL = getSocketUrl();

let socket = null;

/**
 * Initialize socket connection
 */
export const initSocket = (token) => {
  if (!token) {
    console.error('No token provided for socket connection');
    return null;
  }

  if (socket && socket.connected) {
    return socket;
  }

  socket = io(SOCKET_URL, {
    auth: {
      token
    },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionAttempts: 5
  });

  socket.on('connect', () => {
    console.log('Socket connected:', socket.id);
  });

  socket.on('disconnect', (reason) => {
    console.log('Socket disconnected:', reason);
  });

  socket.on('error', (error) => {
    console.error('Socket error:', error);
  });

  socket.on('connect_error', (error) => {
    console.error('Socket connection error:', error);
  });

  return socket;
};

/**
 * Get current socket instance
 */
export const getSocket = () => {
  return socket;
};

/**
 * Disconnect socket
 */
export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

/**
 * Join a session
 */
export const joinSession = (sessionId) => {
  if (!socket) {
    console.error('Socket not initialized');
    return;
  }
  socket.emit('joinSession', { sessionId });
};

/**
 * Leave a session
 */
export const leaveSession = (sessionId) => {
  if (!socket) return;
  socket.emit('leaveSession', { sessionId });
};

/**
 * Send camera movement
 */
export const sendCameraMove = (sessionId, camera) => {
  if (!socket) return;
  socket.emit('cameraMove', { sessionId, camera });
};

/**
 * Add annotation
 */
export const addAnnotation = (sessionId, coords, text, color, type) => {
  if (!socket) return;
  socket.emit('annotationAdd', {
    sessionId,
    coords,
    text,
    color,
    type
  });
};

/**
 * Update annotation
 */
export const updateAnnotation = (annotationId, text, color) => {
  if (!socket) return;
  socket.emit('annotationUpdate', {
    annotationId,
    text,
    color
  });
};

/**
 * Delete annotation
 */
export const deleteAnnotation = (annotationId) => {
  if (!socket) return;
  socket.emit('annotationDelete', { annotationId });
};

/**
 * Send chat message
 */
export const sendChatMessage = (sessionId, message) => {
  if (!socket) return;
  socket.emit('chatMessage', { sessionId, message });
};

/**
 * Save session state
 */
export const saveSession = (sessionId, cameraState) => {
  if (!socket) return;
  socket.emit('sessionSave', { sessionId, cameraState });
};

/**
 * Send drawing stroke (real-time)
 */
export const sendDrawStroke = (sessionId, points, color, userId) => {
  if (!socket) return;
  socket.emit('drawStroke', { sessionId, points, color, userId });
};

/**
 * Send drawing end (save to DB)
 */
export const sendDrawEnd = (sessionId, path, color, userId) => {
  if (!socket) return;
  socket.emit('drawEnd', { sessionId, path, color, userId });
};

/**
 * Clear all drawings
 */
export const clearDrawings = (sessionId, userId) => {
  if (!socket) return;
  socket.emit('clearDrawings', { sessionId, userId });
};

/**
 * Subscribe to socket events
 */
export const onSocketEvent = (event, callback) => {
  if (!socket) return;
  socket.on(event, callback);
};

/**
 * Unsubscribe from socket events
 */
export const offSocketEvent = (event, callback) => {
  if (!socket) return;
  if (callback) {
    socket.off(event, callback);
  } else {
    socket.off(event);
  }
};

export default {
  initSocket,
  getSocket,
  disconnectSocket,
  joinSession,
  leaveSession,
  sendCameraMove,
  addAnnotation,
  updateAnnotation,
  deleteAnnotation,
  sendChatMessage,
  saveSession,
  sendDrawStroke,
  sendDrawEnd,
  clearDrawings,
  onSocketEvent,
  offSocketEvent
};
