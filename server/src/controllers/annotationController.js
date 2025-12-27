import Annotation from '../models/Annotation.js';
import Session from '../models/Session.js';

/**
 * Create annotation
 * POST /api/annotations
 */
export const createAnnotation = async (req, res) => {
  try {
    const { sessionId, coords, text, color, type, metadata } = req.body;

    // Verify session exists and user has access
    const session = await Session.findById(sessionId);
    
    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    if (!session.isParticipant(req.userId)) {
      return res.status(403).json({
        success: false,
        message: 'Not a participant of this session'
      });
    }

    if (!session.settings.allowAnnotations) {
      return res.status(403).json({
        success: false,
        message: 'Annotations are disabled for this session'
      });
    }

    // Create annotation
    const annotation = new Annotation({
      sessionId,
      userId: req.userId,
      coords,
      text,
      color: color || '#ff0000',
      type: type || 'point',
      metadata: metadata || {}
    });

    await annotation.save();
    await annotation.populate('userId', 'name email');

    // Add to session
    session.annotations.push(annotation._id);
    await session.save();

    res.status(201).json({
      success: true,
      message: 'Annotation created successfully',
      data: {
        annotation
      }
    });
  } catch (error) {
    console.error('Create annotation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create annotation',
      error: error.message
    });
  }
};

/**
 * Get annotation by ID
 * GET /api/annotations/:id
 */
export const getAnnotation = async (req, res) => {
  try {
    const { id } = req.params;

    const annotation = await Annotation.findById(id)
      .populate('userId', 'name email')
      .populate('sessionId', 'name');

    if (!annotation) {
      return res.status(404).json({
        success: false,
        message: 'Annotation not found'
      });
    }

    res.json({
      success: true,
      data: {
        annotation
      }
    });
  } catch (error) {
    console.error('Get annotation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get annotation',
      error: error.message
    });
  }
};

/**
 * Update annotation
 * PUT /api/annotations/:id
 */
export const updateAnnotation = async (req, res) => {
  try {
    const { id } = req.params;
    const { text, color, type, metadata } = req.body;

    const annotation = await Annotation.findById(id);

    if (!annotation) {
      return res.status(404).json({
        success: false,
        message: 'Annotation not found'
      });
    }

    // Check if user owns the annotation
    if (annotation.userId.toString() !== req.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this annotation'
      });
    }

    // Update fields
    if (text !== undefined) annotation.text = text;
    if (color !== undefined) annotation.color = color;
    if (type !== undefined) annotation.type = type;
    if (metadata !== undefined) annotation.metadata = metadata;

    annotation.updatedAt = new Date();
    await annotation.save();
    await annotation.populate('userId', 'name email');

    res.json({
      success: true,
      message: 'Annotation updated successfully',
      data: {
        annotation
      }
    });
  } catch (error) {
    console.error('Update annotation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update annotation',
      error: error.message
    });
  }
};

/**
 * Delete annotation
 * DELETE /api/annotations/:id
 */
export const deleteAnnotation = async (req, res) => {
  try {
    const { id } = req.params;

    const annotation = await Annotation.findById(id);

    if (!annotation) {
      return res.status(404).json({
        success: false,
        message: 'Annotation not found'
      });
    }

    // Check if user owns the annotation or is session owner
    const session = await Session.findById(annotation.sessionId);
    const isOwner = annotation.userId.toString() === req.userId.toString();
    const isSessionOwner = session && session.owner.toString() === req.userId.toString();

    if (!isOwner && !isSessionOwner) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this annotation'
      });
    }

    // Remove from session
    if (session) {
      session.annotations = session.annotations.filter(
        a => a.toString() !== id
      );
      await session.save();
    }

    await Annotation.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Annotation deleted successfully'
    });
  } catch (error) {
    console.error('Delete annotation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete annotation',
      error: error.message
    });
  }
};

/**
 * Get annotations by session
 * GET /api/annotations/session/:sessionId
 */
export const getAnnotationsBySession = async (req, res) => {
  try {
    const { sessionId } = req.params;

    const annotations = await Annotation.find({ sessionId })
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
    console.error('Get annotations by session error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get annotations',
      error: error.message
    });
  }
};

export default {
  createAnnotation,
  getAnnotation,
  updateAnnotation,
  deleteAnnotation,
  getAnnotationsBySession
};
