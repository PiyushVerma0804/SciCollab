import jwt from 'jsonwebtoken';
import Session from '../models/Session.js';
import Annotation from '../models/Annotation.js';
import User from '../models/User.js';
import socketManager from '../managers/socketManager.js';
import crypto from 'crypto';

/**
 * Verify socket JWT token
 */
const verifySocketToken = async (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-passwordHash');
    return user;
  } catch (error) {
    return null;
  }
};

/**
 * Initialize Socket.IO handlers
 */
export const initializeSocketHandlers = (io) => {
  
  // Middleware to authenticate socket connections
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        return next(new Error('Authentication error'));
      }

      const user = await verifySocketToken(token);
      
      if (!user) {
        return next(new Error('Authentication error'));
      }

      socket.userId = user._id.toString();
      socket.user = user;
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.userId}`);

    /**
     * Join session room
     */
    socket.on('joinSession', async (data) => {
      try {
        const { sessionId } = data;

        // Validate session
        const session = await Session.findById(sessionId)
          .populate('owner', 'name email')
          .populate('participants.userId', 'name email');

        if (!session) {
          socket.emit('error', { message: 'Session not found' });
          return;
        }

        // Auto-add user as participant if not already
        if (!session.isParticipant(socket.userId)) {
          session.participants.push({
            userId: socket.userId,
            role: 'viewer',
            joinedAt: new Date()
          });
          await session.save();
          await session.populate('participants.userId', 'name email');
          console.log(`User ${socket.userId} auto-joined session ${sessionId} via WebSocket`);
        }

        // Join socket room
        socket.join(sessionId);
        socket.currentSessionId = sessionId;

        // Use socket manager to track connections (prevents duplicates)
        const { sessionUsers, isNewJoin } = socketManager.joinSession(sessionId, socket.userId, socket);

        // Get annotations
        const annotations = await Annotation.find({ sessionId })
          .sort({ createdAt: 1 })
          .populate('userId', 'name email');

        // Send session data to user
        socket.emit('sessionJoined', {
          session,
          annotations,
          activeUsers: sessionUsers
        });

        // Notify others only if this is a new join (prevents duplicate notifications)
        if (isNewJoin) {
          socket.to(sessionId).emit('userJoined', {
            userId: socket.userId,
            user: socket.user,
            timestamp: new Date()
          });
        }

        console.log(`User ${socket.userId} joined session ${sessionId} (${sessionUsers.length} active)`);
      } catch (error) {
        console.error('Join session error:', error);
        socket.emit('error', { message: 'Failed to join session' });
      }
    });

    /**
     * Camera movement sync
     */
    socket.on('cameraMove', (data) => {
      try {
        const { sessionId, camera } = data;

        if (!sessionId || socket.currentSessionId !== sessionId) {
          return;
        }

        // Broadcast to others in the room
        socket.to(sessionId).emit('cameraMove', {
          userId: socket.userId,
          camera,
          timestamp: Date.now()
        });
      } catch (error) {
        console.error('Camera move error:', error);
      }
    });

    /**
     * Add annotation
     */
    socket.on('annotationAdd', async (data) => {
      try {
        const { sessionId, coords, text, color, type } = data;

        if (!sessionId || socket.currentSessionId !== sessionId) {
          socket.emit('error', { message: 'Invalid session' });
          return;
        }

        // Verify session and permissions
        const session = await Session.findById(sessionId);
        
        if (!session || !session.isParticipant(socket.userId)) {
          socket.emit('error', { message: 'Not authorized' });
          return;
        }

        if (!session.settings.allowAnnotations) {
          socket.emit('error', { message: 'Annotations disabled' });
          return;
        }

        // Create annotation
        const annotation = new Annotation({
          sessionId,
          userId: socket.userId,
          coords,
          text: text || '',
          color: color || '#ff0000',
          type: type || 'point'
        });

        await annotation.save();
        await annotation.populate('userId', 'name email');

        // Add to session
        session.annotations.push(annotation._id);
        await session.save();

        // Broadcast to all in room (including sender)
        io.to(sessionId).emit('annotationCreated', {
          annotation,
          timestamp: Date.now()
        });

        console.log(`Annotation created in session ${sessionId}`);
      } catch (error) {
        console.error('Annotation add error:', error);
        socket.emit('error', { message: 'Failed to create annotation' });
      }
    });

    /**
     * Update annotation
     */
    socket.on('annotationUpdate', async (data) => {
      try {
        const { annotationId, text, color } = data;

        const annotation = await Annotation.findById(annotationId);
        
        if (!annotation) {
          socket.emit('error', { message: 'Annotation not found' });
          return;
        }

        // Check ownership
        if (annotation.userId.toString() !== socket.userId) {
          socket.emit('error', { message: 'Not authorized' });
          return;
        }

        // Update
        if (text !== undefined) annotation.text = text;
        if (color !== undefined) annotation.color = color;
        annotation.updatedAt = new Date();
        
        await annotation.save();
        await annotation.populate('userId', 'name email');

        // Broadcast update
        io.to(annotation.sessionId.toString()).emit('annotationUpdated', {
          annotation,
          timestamp: Date.now()
        });
      } catch (error) {
        console.error('Annotation update error:', error);
        socket.emit('error', { message: 'Failed to update annotation' });
      }
    });

    /**
     * Delete annotation
     */
    socket.on('annotationDelete', async (data) => {
      try {
        const { annotationId } = data;

        const annotation = await Annotation.findById(annotationId);
        
        if (!annotation) {
          socket.emit('error', { message: 'Annotation not found' });
          return;
        }

        const sessionId = annotation.sessionId.toString();

        // Check ownership or session owner
        const session = await Session.findById(sessionId);
        const isOwner = annotation.userId.toString() === socket.userId;
        const isSessionOwner = session.owner.toString() === socket.userId;

        if (!isOwner && !isSessionOwner) {
          socket.emit('error', { message: 'Not authorized' });
          return;
        }

        await Annotation.findByIdAndDelete(annotationId);

        // Broadcast deletion
        io.to(sessionId).emit('annotationDeleted', {
          annotationId,
          timestamp: Date.now()
        });
      } catch (error) {
        console.error('Annotation delete error:', error);
        socket.emit('error', { message: 'Failed to delete annotation' });
      }
    });

    /**
     * Chat message
     */
    socket.on('chatMessage', async (data) => {
      try {
        const { sessionId, message, messageId } = data;

        if (!sessionId || socket.currentSessionId !== sessionId) {
          return;
        }

        // Generate message ID if not provided
        const msgId = messageId || crypto.randomBytes(16).toString('hex');

        // Check for duplicate message (prevents double-send)
        if (socketManager.isDuplicateMessage(msgId)) {
          console.log(`Duplicate message detected: ${msgId}`);
          return;
        }

        const session = await Session.findById(sessionId);
        
        if (!session || !session.isParticipant(socket.userId)) {
          return;
        }

        if (!session.settings.allowChat) {
          socket.emit('error', { message: 'Chat disabled' });
          return;
        }

        const chatData = {
          messageId: msgId,
          userId: socket.userId,
          user: {
            _id: socket.user._id,
            name: socket.user.name,
            email: socket.user.email
          },
          message,
          timestamp: Date.now()
        };

        // Broadcast to all in room (including sender for confirmation)
        io.to(sessionId).emit('chatMessage', chatData);
        
        console.log(`Chat message ${msgId} sent in session ${sessionId}`);
      } catch (error) {
        console.error('Chat message error:', error);
      }
    });

    /**
     * Model transformation sync
     */
    socket.on('modelTransform', (data) => {
      try {
        const { sessionId, transform } = data;

        if (!sessionId || socket.currentSessionId !== sessionId) {
          return;
        }

        // Broadcast to others in the room
        socket.to(sessionId).emit('modelTransform', {
          userId: socket.userId,
          transform,
          timestamp: Date.now()
        });
      } catch (error) {
        console.error('Model transform error:', error);
      }
    });

    /**
     * Cursor/pointer position sync
     */
    socket.on('cursorMove', (data) => {
      try {
        const { sessionId, position } = data;

        if (!sessionId || socket.currentSessionId !== sessionId) {
          return;
        }

        // Broadcast to others in the room
        socket.to(sessionId).emit('cursorMove', {
          userId: socket.userId,
          user: {
            name: socket.user.name,
            color: socket.user.color || '#' + Math.floor(Math.random()*16777215).toString(16)
          },
          position,
          timestamp: Date.now()
        });
      } catch (error) {
        console.error('Cursor move error:', error);
      }
    });

    /**
     * Save session state
     */
    socket.on('sessionSave', async (data) => {
      try {
        const { sessionId, cameraState } = data;

        const session = await Session.findById(sessionId);
        
        if (!session || !session.canEdit(socket.userId)) {
          socket.emit('error', { message: 'Not authorized' });
          return;
        }

        if (cameraState) {
          session.cameraState = cameraState;
        }
        
        session.updatedAt = new Date();
        await session.save();

        socket.emit('sessionSaved', {
          success: true,
          timestamp: Date.now()
        });
      } catch (error) {
        console.error('Session save error:', error);
        socket.emit('error', { message: 'Failed to save session' });
      }
    });

    /**
     * Leave session
     */
    socket.on('leaveSession', (data) => {
      try {
        const { sessionId } = data;
        
        if (sessionId) {
          socket.leave(sessionId);
          
          // Remove from socket manager
          const removed = socketManager.removeUserFromSession(sessionId, socket.userId);
          
          if (removed) {
            // Notify others
            socket.to(sessionId).emit('userLeft', {
              userId: socket.userId,
              user: socket.user,
              timestamp: Date.now()
            });
          }
        }
        
        socket.currentSessionId = null;
      } catch (error) {
        console.error('Leave session error:', error);
      }
    });

    /**
     * Disconnect
     */
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.userId} (socket: ${socket.id})`);
      
      // Remove socket from manager and get session info
      const info = socketManager.removeSocket(socket.id);
      
      if (info && info.sessionId) {
        // Notify others that user left
        socket.to(info.sessionId).emit('userLeft', {
          userId: info.userId,
          user: socket.user,
          timestamp: Date.now()
        });
        
        console.log(`User ${info.userId} removed from session ${info.sessionId} on disconnect`);
      }
    });
  });
};

export default initializeSocketHandlers;
