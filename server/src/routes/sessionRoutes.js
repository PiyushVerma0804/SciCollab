import express from 'express';
import {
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
  revokeInvitation,
  addNote,
  getNotes,
  updateNote,
  deleteNote
} from '../controllers/sessionController.js';
import { authenticate } from '../middleware/auth.js';
import { validateCreateSession, validateObjectId } from '../middleware/validation.js';

const router = express.Router();

/**
 * @route   POST /api/sessions
 * @desc    Create new session
 * @access  Private
 */
router.post('/', authenticate, validateCreateSession, createSession);

/**
 * @route   GET /api/sessions/my-sessions
 * @desc    Get user's sessions
 * @access  Private
 */
router.get('/my-sessions', authenticate, getUserSessions);

/**
 * @route   GET /api/sessions/:id
 * @desc    Get session by ID
 * @access  Private
 */
router.get('/:id', authenticate, validateObjectId('id'), getSession);

/**
 * @route   POST /api/sessions/:id/join
 * @desc    Join session
 * @access  Private
 */
router.post('/:id/join', authenticate, validateObjectId('id'), joinSession);

/**
 * @route   POST /api/sessions/:id/save
 * @desc    Save session state
 * @access  Private
 */
router.post('/:id/save', authenticate, validateObjectId('id'), saveSessionState);

/**
 * @route   GET /api/sessions/:id/annotations
 * @desc    Get session annotations
 * @access  Private
 */
router.get('/:id/annotations', authenticate, validateObjectId('id'), getSessionAnnotations);

/**
 * @route   DELETE /api/sessions/:id
 * @desc    Delete session
 * @access  Private
 */
router.delete('/:id', authenticate, validateObjectId('id'), deleteSession);

/**
 * @route   POST /api/sessions/:id/invite
 * @desc    Create invitation for session
 * @access  Private (Owner only)
 */
router.post('/:id/invite', authenticate, validateObjectId('id'), createInvitation);

/**
 * @route   POST /api/sessions/join/:token
 * @desc    Join session via invitation token
 * @access  Private
 */
router.post('/join/:token', authenticate, joinViaInvitation);

/**
 * @route   GET /api/sessions/:id/invitations
 * @desc    Get invitations for a session
 * @access  Private (Owner only)
 */
router.get('/:id/invitations', authenticate, validateObjectId('id'), getSessionInvitations);

/**
 * @route   DELETE /api/sessions/invitations/:invitationId
 * @desc    Revoke invitation
 * @access  Private (Owner only)
 */
router.delete('/invitations/:invitationId', authenticate, validateObjectId('invitationId'), revokeInvitation);

/**
 * @route   POST /api/sessions/:id/notes
 * @desc    Add note to session
 * @access  Private (Participants only)
 */
router.post('/:id/notes', authenticate, validateObjectId('id'), addNote);

/**
 * @route   GET /api/sessions/:id/notes
 * @desc    Get session notes
 * @access  Private (Participants only)
 */
router.get('/:id/notes', authenticate, validateObjectId('id'), getNotes);

/**
 * @route   PUT /api/sessions/:id/notes/:noteId
 * @desc    Update note
 * @access  Private (Author only)
 */
router.put('/:id/notes/:noteId', authenticate, validateObjectId('id'), updateNote);

/**
 * @route   DELETE /api/sessions/:id/notes/:noteId
 * @desc    Delete note
 * @access  Private (Author/Owner only)
 */
router.delete('/:id/notes/:noteId', authenticate, validateObjectId('id'), deleteNote);

export default router;
