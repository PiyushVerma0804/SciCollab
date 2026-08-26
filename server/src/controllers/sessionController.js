import Session from '../models/Session.js';
import Annotation from '../models/Annotation.js';
import FileMetadata from '../models/FileMetadata.js';
import Invitation from '../models/Invitation.js';
import crypto from 'crypto';

/**
 * Create new session
 * POST /api/sessions
 */
export const createSession = async (req, res) => {
  try {
    const { name, fileId, description, isPublic, frames } = req.body;

    // Verify file exists
    const file = await FileMetadata.findById(fileId);
    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    // Create session
    const session = new Session({
      name,
      description,
      owner: req.userId,
      fileId,
      frames: frames || [],
      isPublic: isPublic || false,
      participants: [{
        userId: req.userId,
        role: 'owner',
        joinedAt: new Date()
      }]
    });

    await session.save();

    // Populate owner info
    await session.populate('owner', 'name email');

    res.status(201).json({
      success: true,
      message: 'Session created successfully',
      data: {
        session
      }
    });
  } catch (error) {
    console.error('Create session error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create session',
      error: error.message
    });
  }
};

/**
 * Get session by ID
 * GET /api/sessions/:id
 */
export const getSession = async (req, res) => {
  try {
    const { id } = req.params;

    const session = await Session.findById(id)
      .populate('owner', 'name email')
      .populate('participants.userId', 'name email')
      .populate('annotations');

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Auto-add user as participant if not already
    if (!session.isParticipant(req.userId)) {
      session.participants.push({
        userId: req.userId,
        role: 'viewer',
        joinedAt: new Date()
      });
      await session.save();
      await session.populate('participants.userId', 'name email');
      console.log(`User ${req.userId} auto-joined session ${id}`);
    }

    res.json({
      success: true,
      data: {
        session
      }
    });
  } catch (error) {
    console.error('Get session error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get session',
      error: error.message
    });
  }
};

/**
 * Get user's sessions
 * GET /api/sessions/my-sessions
 */
export const getUserSessions = async (req, res) => {
  try {
    const sessions = await Session.find({
      $or: [
        { owner: req.userId },
        { 'participants.userId': req.userId }
      ]
    })
      .sort({ updatedAt: -1 })
      .populate('owner', 'name email')
      .populate('participants.userId', 'name email');

    res.json({
      success: true,
      data: {
        sessions,
        count: sessions.length
      }
    });
  } catch (error) {
    console.error('Get user sessions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get sessions',
      error: error.message
    });
  }
};

/**
 * Join session
 * POST /api/sessions/:id/join
 */
export const joinSession = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    const session = await Session.findById(id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Check if already a participant
    if (session.isParticipant(req.userId)) {
      return res.status(400).json({
        success: false,
        message: 'Already a participant'
      });
    }

    // Check max participants
    if (session.participants.length >= session.settings.maxParticipants) {
      return res.status(400).json({
        success: false,
        message: 'Session is full'
      });
    }

    // Add participant
    session.participants.push({
      userId: req.userId,
      role: role || 'viewer',
      joinedAt: new Date()
    });

    await session.save();
    await session.populate('participants.userId', 'name email');

    res.json({
      success: true,
      message: 'Joined session successfully',
      data: {
        session
      }
    });
  } catch (error) {
    console.error('Join session error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to join session',
      error: error.message
    });
  }
};

/**
 * Save session state
 * POST /api/sessions/:id/save
 */
export const saveSessionState = async (req, res) => {
  try {
    const { id } = req.params;
    const { cameraState, annotations } = req.body;

    const session = await Session.findById(id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Check if user can edit
    if (!session.canEdit(req.userId)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to edit session'
      });
    }

    // Update camera state
    if (cameraState) {
      session.cameraState = cameraState;
    }

    // Update annotations reference
    if (annotations) {
      session.annotations = annotations;
    }

    session.updatedAt = new Date();
    await session.save();

    res.json({
      success: true,
      message: 'Session saved successfully',
      data: {
        session
      }
    });
  } catch (error) {
    console.error('Save session error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save session',
      error: error.message
    });
  }
};

/**
 * Get session annotations
 * GET /api/sessions/:id/annotations
 */
export const getSessionAnnotations = async (req, res) => {
  try {
    const { id } = req.params;

    const session = await Session.findById(id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Auto-add user as participant if not already
    if (!session.isParticipant(req.userId)) {
      session.participants.push({
        userId: req.userId,
        role: 'viewer',
        joinedAt: new Date()
      });
      await session.save();
    }

    const annotations = await Annotation.find({ sessionId: id })
      .sort({ createdAt: 1 })
      .populate('userId', 'name email');

    res.json({
      success: true,
      data: {
        annotations,
        count: annotations.length
      }
    });
  } catch (error) {
    console.error('Get annotations error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get annotations',
      error: error.message
    });
  }
};

/**
 * Delete session
 * DELETE /api/sessions/:id
 */
export const deleteSession = async (req, res) => {
  try {
    const { id } = req.params;

    const session = await Session.findById(id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Only owner can delete
    if (session.owner.toString() !== req.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only owner can delete session'
      });
    }

    // Delete all annotations
    await Annotation.deleteMany({ sessionId: id });

    // Delete session
    await Session.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Session deleted successfully'
    });
  } catch (error) {
    console.error('Delete session error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete session',
      error: error.message
    });
  }
};

/**
 * Add note to session
 * POST /api/sessions/:id/notes
 */
export const addNote = async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Note content is required'
      });
    }

    const session = await Session.findById(id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Check if user is participant
    if (!session.isParticipant(req.userId)) {
      return res.status(403).json({
        success: false,
        message: 'Only participants can add notes'
      });
    }

    // Add note
    const note = {
      content: content.trim(),
      userId: req.userId,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    session.notes.push(note);
    await session.save();
    await session.populate('notes.userId', 'name email');

    res.status(201).json({
      success: true,
      message: 'Note added successfully',
      data: {
        note: session.notes[session.notes.length - 1]
      }
    });
  } catch (error) {
    console.error('Add note error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add note',
      error: error.message
    });
  }
};

/**
 * Get session notes
 * GET /api/sessions/:id/notes
 */
export const getNotes = async (req, res) => {
  try {
    const { id } = req.params;

    const session = await Session.findById(id)
      .populate('notes.userId', 'name email');

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Check if user is participant
    if (!session.isParticipant(req.userId)) {
      return res.status(403).json({
        success: false,
        message: 'Only participants can view notes'
      });
    }

    res.json({
      success: true,
      data: {
        notes: session.notes || [],
        count: session.notes?.length || 0
      }
    });
  } catch (error) {
    console.error('Get notes error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get notes',
      error: error.message
    });
  }
};

/**
 * Update note
 * PUT /api/sessions/:id/notes/:noteId
 */
export const updateNote = async (req, res) => {
  try {
    const { id, noteId } = req.params;
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Note content is required'
      });
    }

    const session = await Session.findById(id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Find note
    const note = session.notes.id(noteId);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found'
      });
    }

    // Only author can update
    if (note.userId.toString() !== req.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only note author can update'
      });
    }

    // Update note
    note.content = content.trim();
    note.updatedAt = new Date();

    await session.save();
    await session.populate('notes.userId', 'name email');

    res.json({
      success: true,
      message: 'Note updated successfully',
      data: {
        note
      }
    });
  } catch (error) {
    console.error('Update note error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update note',
      error: error.message
    });
  }
};

/**
 * Delete note
 * DELETE /api/sessions/:id/notes/:noteId
 */
export const deleteNote = async (req, res) => {
  try {
    const { id, noteId } = req.params;

    const session = await Session.findById(id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Find note
    const note = session.notes.id(noteId);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found'
      });
    }

    // Only author or session owner can delete
    if (note.userId.toString() !== req.userId.toString() && 
        session.owner.toString() !== req.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this note'
      });
    }

    // Remove note
    note.deleteOne();
    await session.save();

    res.json({
      success: true,
      message: 'Note deleted successfully'
    });
  } catch (error) {
    console.error('Delete note error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete note',
      error: error.message
    });
  }
};

/**
 * Create invitation for session
 * POST /api/sessions/:id/invite
 */
export const createInvitation = async (req, res) => {
  try {
    const { id } = req.params;
    const { email, role, expiresInHours, maxUses } = req.body;

    const session = await Session.findById(id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Only owner can create invitations
    if (session.owner.toString() !== req.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only session owner can create invitations'
      });
    }

    // Generate secure random token
    const token = crypto.randomBytes(32).toString('hex');

    // Calculate expiration (default 7 days)
    const hoursToExpire = expiresInHours || 168; // 7 days
    const expiresAt = new Date(Date.now() + hoursToExpire * 60 * 60 * 1000);

    // Create invitation
    const invitation = new Invitation({
      token,
      sessionId: id,
      invitedBy: req.userId,
      email,
      role: role || 'viewer',
      expiresAt,
      maxUses: maxUses || 1
    });

    await invitation.save();

    // Generate invitation URL
    const primaryFrontendUrl = (process.env.FRONTEND_URL || 'http://localhost:5173')
      .split(',')[0]
      .trim()
      .replace(/\/+$/, '');
    const inviteUrl = `${primaryFrontendUrl}/join/${token}`;

    res.status(201).json({
      success: true,
      message: 'Invitation created successfully',
      data: {
        invitation: {
          _id: invitation._id,
          token: invitation.token,
          inviteUrl,
          email: invitation.email,
          role: invitation.role,
          expiresAt: invitation.expiresAt,
          maxUses: invitation.maxUses
        }
      }
    });
  } catch (error) {
    console.error('Create invitation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create invitation',
      error: error.message
    });
  }
};

/**
 * Join session via invitation token
 * POST /api/sessions/join/:token
 */
export const joinViaInvitation = async (req, res) => {
  try {
    const { token } = req.params;

    // Find invitation
    const invitation = await Invitation.findOne({ token, isActive: true })
      .populate('sessionId');

    if (!invitation) {
      return res.status(404).json({
        success: false,
        message: 'Invalid or expired invitation'
      });
    }

    // Check if invitation is valid
    if (!invitation.isValid()) {
      invitation.isActive = false;
      await invitation.save();
      
      return res.status(400).json({
        success: false,
        message: 'Invitation has expired or reached maximum uses'
      });
    }

    const session = invitation.sessionId;

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Check if user is already a participant
    if (!session.isParticipant(req.userId)) {
      // Add user to session
      session.participants.push({
        userId: req.userId,
        role: invitation.role,
        joinedAt: new Date()
      });
      await session.save();
    }

    // Mark invitation as used
    await invitation.markUsed(req.userId);

    // Populate session data
    await session.populate('owner', 'name email');
    await session.populate('participants.userId', 'name email');

    res.json({
      success: true,
      message: 'Successfully joined session',
      data: {
        session,
        role: invitation.role
      }
    });
  } catch (error) {
    console.error('Join via invitation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to join session',
      error: error.message
    });
  }
};

/**
 * Get invitations for a session
 * GET /api/sessions/:id/invitations
 */
export const getSessionInvitations = async (req, res) => {
  try {
    const { id } = req.params;

    const session = await Session.findById(id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Only owner can view invitations
    if (session.owner.toString() !== req.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only session owner can view invitations'
      });
    }

    const invitations = await Invitation.find({ sessionId: id })
      .sort({ createdAt: -1 })
      .populate('invitedBy', 'name email')
      .populate('usedBy', 'name email');

    res.json({
      success: true,
      data: {
        invitations,
        count: invitations.length
      }
    });
  } catch (error) {
    console.error('Get invitations error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get invitations',
      error: error.message
    });
  }
};

/**
 * Revoke invitation
 * DELETE /api/sessions/invitations/:invitationId
 */
export const revokeInvitation = async (req, res) => {
  try {
    const { invitationId } = req.params;

    const invitation = await Invitation.findById(invitationId)
      .populate('sessionId');

    if (!invitation) {
      return res.status(404).json({
        success: false,
        message: 'Invitation not found'
      });
    }

    const session = invitation.sessionId;

    // Only owner can revoke invitations
    if (session.owner.toString() !== req.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only session owner can revoke invitations'
      });
    }

    invitation.isActive = false;
    await invitation.save();

    res.json({
      success: true,
      message: 'Invitation revoked successfully'
    });
  } catch (error) {
    console.error('Revoke invitation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to revoke invitation',
      error: error.message
    });
  }
};

export default {
  createSession,
  getSession,
  getUserSessions,
  joinSession,
  saveSessionState,
  getSessionAnnotations,
  deleteSession,
  createInvitation,
  joinViaInvitation,
  getSessionInvitations,
  revokeInvitation
};
