import express from 'express';
import {
  createAnnotation,
  getAnnotation,
  updateAnnotation,
  deleteAnnotation,
  getAnnotationsBySession
} from '../controllers/annotationController.js';
import { authenticate } from '../middleware/auth.js';
import { validateCreateAnnotation, validateObjectId } from '../middleware/validation.js';

const router = express.Router();

/**
 * @route   POST /api/annotations
 * @desc    Create new annotation
 * @access  Private
 */
router.post('/', authenticate, validateCreateAnnotation, createAnnotation);

/**
 * @route   GET /api/annotations/session/:sessionId
 * @desc    Get annotations by session
 * @access  Private
 */
router.get('/session/:sessionId', authenticate, validateObjectId('sessionId'), getAnnotationsBySession);

/**
 * @route   GET /api/annotations/:id
 * @desc    Get annotation by ID
 * @access  Private
 */
router.get('/:id', authenticate, validateObjectId('id'), getAnnotation);

/**
 * @route   PUT /api/annotations/:id
 * @desc    Update annotation
 * @access  Private
 */
router.put('/:id', authenticate, validateObjectId('id'), updateAnnotation);

/**
 * @route   DELETE /api/annotations/:id
 * @desc    Delete annotation
 * @access  Private
 */
router.delete('/:id', authenticate, validateObjectId('id'), deleteAnnotation);

export default router;
