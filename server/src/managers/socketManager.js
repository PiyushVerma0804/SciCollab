/**
 * Socket Manager for SciCollab
 * Manages WebSocket connections, prevents duplicates, and handles session state
 */

class SocketManager {
  constructor() {
    // Map of sessionId -> Map of userId -> socket
    this.sessions = new Map();
    
    // Map of socketId -> { userId, sessionId }
    this.socketToUser = new Map();
    
    // Map of userId -> Set of socketIds (for multi-device support)
    this.userSockets = new Map();
    
    // Message deduplication - messageId -> timestamp
    this.messageCache = new Map();
    this.MESSAGE_CACHE_TTL = 5000; // 5 seconds
  }

  /**
   * Add user to session
   */
  joinSession(sessionId, userId, socket) {
    // Check if user is already in this session from another socket
    if (this.isUserInSession(sessionId, userId)) {
      // User reconnecting - remove old socket first
      this.removeUserFromSession(sessionId, userId);
    }

    // Create session map if doesn't exist
    if (!this.sessions.has(sessionId)) {
      this.sessions.set(sessionId, new Map());
    }

    // Add user to session
    const sessionUsers = this.sessions.get(sessionId);
    sessionUsers.set(userId, socket);

    // Track socket to user mapping
    this.socketToUser.set(socket.id, { userId, sessionId });

    // Track user's sockets
    if (!this.userSockets.has(userId)) {
      this.userSockets.set(userId, new Set());
    }
    this.userSockets.get(userId).add(socket.id);

    console.log(`[SocketManager] User ${userId} joined session ${sessionId} (socket: ${socket.id})`);
    
    return {
      sessionUsers: this.getSessionUserIds(sessionId),
      isNewJoin: true
    };
  }

  /**
   * Remove user from session
   */
  removeUserFromSession(sessionId, userId) {
    const sessionUsers = this.sessions.get(sessionId);
    if (!sessionUsers) return false;

    const socket = sessionUsers.get(userId);
    if (socket) {
      // Remove from session
      sessionUsers.delete(userId);
      
      // Remove socket mapping
      this.socketToUser.delete(socket.id);
      
      // Remove from user sockets
      const userSocketSet = this.userSockets.get(userId);
      if (userSocketSet) {
        userSocketSet.delete(socket.id);
        if (userSocketSet.size === 0) {
          this.userSockets.delete(userId);
        }
      }

      // Clean up empty session
      if (sessionUsers.size === 0) {
        this.sessions.delete(sessionId);
      }

      console.log(`[SocketManager] User ${userId} left session ${sessionId}`);
      return true;
    }
    
    return false;
  }

  /**
   * Remove socket completely (on disconnect)
   */
  removeSocket(socketId) {
    const mapping = this.socketToUser.get(socketId);
    if (!mapping) return null;

    const { userId, sessionId } = mapping;
    this.removeUserFromSession(sessionId, userId);
    
    return { userId, sessionId };
  }

  /**
   * Check if user is in session
   */
  isUserInSession(sessionId, userId) {
    const sessionUsers = this.sessions.get(sessionId);
    return sessionUsers ? sessionUsers.has(userId) : false;
  }

  /**
   * Get all user IDs in a session
   */
  getSessionUserIds(sessionId) {
    const sessionUsers = this.sessions.get(sessionId);
    return sessionUsers ? Array.from(sessionUsers.keys()) : [];
  }

  /**
   * Get all sockets in a session
   */
  getSessionSockets(sessionId) {
    const sessionUsers = this.sessions.get(sessionId);
    return sessionUsers ? Array.from(sessionUsers.values()) : [];
  }

  /**
   * Get socket for a user in a session
   */
  getUserSocket(sessionId, userId) {
    const sessionUsers = this.sessions.get(sessionId);
    return sessionUsers ? sessionUsers.get(userId) : null;
  }

  /**
   * Get session info for socket
   */
  getSocketInfo(socketId) {
    return this.socketToUser.get(socketId) || null;
  }

  /**
   * Check if message is duplicate (deduplication)
   */
  isDuplicateMessage(messageId) {
    const now = Date.now();
    
    // Clean old messages from cache
    for (const [id, timestamp] of this.messageCache.entries()) {
      if (now - timestamp > this.MESSAGE_CACHE_TTL) {
        this.messageCache.delete(id);
      }
    }

    // Check if message exists
    if (this.messageCache.has(messageId)) {
      return true;
    }

    // Add to cache
    this.messageCache.set(messageId, now);
    return false;
  }

  /**
   * Broadcast to all users in session except sender
   */
  broadcastToSession(sessionId, senderId, event, data, io) {
    const sessionUsers = this.sessions.get(sessionId);
    if (!sessionUsers) return;

    for (const [userId, socket] of sessionUsers) {
      if (userId !== senderId) {
        socket.emit(event, data);
      }
    }
  }

  /**
   * Broadcast to all users in session including sender
   */
  broadcastToSessionAll(sessionId, event, data, io) {
    const sessionUsers = this.sessions.get(sessionId);
    if (!sessionUsers) return;

    for (const socket of sessionUsers.values()) {
      socket.emit(event, data);
    }
  }

  /**
   * Get session statistics
   */
  getStats() {
    return {
      totalSessions: this.sessions.size,
      totalConnections: this.socketToUser.size,
      totalUsers: this.userSockets.size,
      sessions: Array.from(this.sessions.entries()).map(([sessionId, users]) => ({
        sessionId,
        userCount: users.size,
        users: Array.from(users.keys())
      }))
    };
  }
}

// Singleton instance
const socketManager = new SocketManager();

export default socketManager;
