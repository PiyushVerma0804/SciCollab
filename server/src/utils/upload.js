import multer from 'multer';
import { GridFsStorage } from 'multer-gridfs-storage';
import path from 'path';
import crypto from 'crypto';
import logger from './logger.js';

// Allowed file extensions and their MIME types
const ALLOWED_EXTENSIONS = {
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.obj': 'model/obj',
  '.mtl': 'model/mtl',
  '.fbx': 'application/octet-stream',
  '.stl': 'model/stl',
  '.3ds': 'application/octet-stream',
  '.dae': 'model/vnd.collada+xml',
  '.ply': 'application/octet-stream',
  '.max': 'application/octet-stream',
  '.blend': 'application/octet-stream',
  '.usdz': 'model/vnd.usdz+zip',
  '.usd': 'model/vnd.usd+usda',
  '.usda': 'model/vnd.usda',
  '.usdc': 'model/vnd.usdc',
  '.usdz': 'model/vnd.usdz+zip',
  '.wrl': 'model/vrml',
  '.x3d': 'model/x3d+xml',
  '.x3db': 'model/x3d+binary',
  '.x3dv': 'model/x3d+vrml',
  '.x3dzip': 'model/x3d+xml',
  '.zgl': 'model/vnd.parasolid.transmit.text',
  '.zt1': 'model/vnd.parasolid.transmit.binary',
};

// File filter with better error handling
const fileFilter = (req, file, cb) => {
  try {
    const ext = path.extname(file.originalname).toLowerCase();
    
    if (ALLOWED_EXTENSIONS[ext]) {
      // Set the correct MIME type based on file extension
      file.mimetype = ALLOWED_EXTENSIONS[ext];
      cb(null, true);
    } else {
      const allowedExtensions = Object.keys(ALLOWED_EXTENSIONS).join(', ');
      const error = new Error(`File type not allowed. Allowed types: ${allowedExtensions}`);
      error.code = 'LIMIT_FILE_TYPE';
      cb(error, false);
    }
  } catch (error) {
    logger.error('File filter error:', error);
    cb(error, false);
  }
};

// Create GridFS storage with better error handling
const createStorage = () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/vizdb';
    
    const storage = new GridFsStorage({
      url: mongoUri,
      options: { 
        useNewUrlParser: true, 
        useUnifiedTopology: true,
        maxPoolSize: 10, // Maintain up to 10 socket connections
        serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
        socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
      },
      file: (req, file) => {
        return new Promise((resolve, reject) => {
          // Ensure database is connected
          if (mongoose.connection.readyState !== 1) {
            return reject(new Error('Database connection not ready'));
          }
          
          crypto.randomBytes(16, (err, buf) => {
            if (err) {
              logger.error('Error generating random bytes:', err);
              return reject(err);
            }
            
            const filename = buf.toString('hex') + path.extname(file.originalname);
            const fileInfo = {
              filename: filename,
              bucketName: 'uploads',
              metadata: {
                originalName: file.originalname,
                uploadedBy: req.userId,
                uploadDate: new Date(),
                fileType: path.extname(file.originalname).substring(1).toUpperCase(),
                size: file.size
              }
            };
            
            logger.info(`File upload started: ${file.originalname} (${(file.size / (1024 * 1024)).toFixed(2)} MB)`);
            resolve(fileInfo);
          });
        });
      }
    });

    // Add error handling for storage
    storage.on('connection', (db) => {
      db.on('error', (err) => {
        logger.error('MongoDB connection error in GridFS:', err);
      });
    });

    return storage;
  } catch (error) {
    logger.error('Error creating GridFS storage:', error);
    throw error;
  }
};

// Get max file size from environment or default to 500MB
const getMaxSize = () => (process.env.MAX_UPLOAD_MB || 500) * 1024 * 1024;

// Error handler for multer
const handleMulterError = (err, req, res, next) => {
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({
      success: false,
      message: `File too large. Maximum size is ${process.env.MAX_UPLOAD_MB || 500}MB`
    });
  }
  
  if (err.code === 'LIMIT_FILE_TYPE') {
    return res.status(415).json({
      success: false,
      message: err.message || 'Invalid file type'
    });
  }
  
  if (err.message === 'Unexpected field') {
    return res.status(400).json({
      success: false,
      message: 'Invalid field name. Make sure the file is sent with the field name "file"'
    });
  }
  
  logger.error('File upload error:', err);
  next(err);
};

// Create multer upload instance with better configuration
let uploadInstance = null;

const getUpload = () => {
  if (!uploadInstance) {
    uploadInstance = multer({
      storage: createStorage(),
      limits: {
        fileSize: getMaxSize(),
        files: 1,
        fields: 5,
        parts: 10
      },
      fileFilter: fileFilter,
      preservePath: true
    });
  }
  return uploadInstance;
};

// Create a function to handle file uploads with error handling
const upload = getUpload().single('file');

// Wrapper function to handle errors properly
const handleFileUpload = (req, res, next) => {
  upload(req, res, (err) => {
    if (err) {
      return handleMulterError(err, req, res, next);
    }
    next();
  });
};

export { upload, handleFileUpload };

export default {
  single: getUpload().single,
  array: getUpload().array,
  fields: getUpload().fields,
  none: getUpload().none,
  handleFileUpload
};
