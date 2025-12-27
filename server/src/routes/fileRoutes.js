import express from 'express';
import mongoose from 'mongoose';
import multer from 'multer';
import { 
  uploadFile, 
  getFileMetadata, 
  streamFile, 
  getUserFiles, 
  deleteFile 
} from '../controllers/fileController.js';
import { authenticate } from '../middleware/auth.js';
import { validateObjectId } from '../middleware/validation.js';
import logger from '../utils/logger.js';

const router = express.Router();

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: (process.env.MAX_UPLOAD_MB || 500) * 1024 * 1024, // 500MB default
    files: 1
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.glb', '.gltf', '.obj', '.fbx', '.stl', '.dae', '.ply', '.mtl'];
    const ext = file.originalname.toLowerCase().substring(file.originalname.lastIndexOf('.'));
    
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error(`File type not allowed. Allowed types: ${allowedTypes.join(', ')}`), false);
    }
  }
});

// Middleware to handle file upload with progress
const uploadWithProgress = (req, res, next) => {
  // Check database connection first
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      success: false,
      message: 'Database connection not ready. Please try again in a moment.'
    });
  }
  
  let progress = 0;
  const fileSize = req.headers['content-length'] ? parseInt(req.headers['content-length']) : 0;
  
  // Log upload start
  logger.info(`Starting file upload: ${req.file ? req.file.originalname : 'unknown'}`);
  
  // Progress tracking
  req.on('data', (chunk) => {
    progress += chunk.length;
    const percent = Math.round((progress / fileSize) * 100);
    if (percent % 10 === 0) { // Log every 10% progress
      logger.info(`Upload progress: ${percent}%`);
    }
  });
  
  // Handle file upload
  upload.single('file')(req, res, (err) => {
    if (err) {
      logger.error('File upload error:', err);
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({
          success: false,
          message: `File too large. Maximum size is ${process.env.MAX_UPLOAD_MB || 500}MB`
        });
      }
      if (err.message.includes('File type not allowed')) {
        return res.status(415).json({
          success: false,
          message: err.message
        });
      }
      return next(err);
    }
    next();
  });
};

/**
 * @route   POST /api/files/upload
 * @desc    Upload 3D file
 * @access  Private
 */
router.post('/upload', 
  authenticate, 
  uploadWithProgress, 
  uploadFile
);

/**
 * @route   GET /api/files/my-files
 * @desc    Get user's uploaded files
 * @access  Private
 */
router.get('/my-files', authenticate, getUserFiles);

/**
 * @route   GET /api/files/:id/metadata
 * @desc    Get file metadata
 * @access  Private
 */
router.get('/:id/metadata', authenticate, validateObjectId('id'), getFileMetadata);

/**
 * @route   GET /api/files/:id/stream
 * @desc    Stream file content
 * @access  Private
 */
router.get('/:id/stream', authenticate, validateObjectId('id'), streamFile);

/**
 * @route   DELETE /api/files/:id
 * @desc    Delete file
 * @access  Private
 */
router.delete('/:id', authenticate, validateObjectId('id'), deleteFile);

export default router;
