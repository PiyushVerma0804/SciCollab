import { GridFSBucket } from 'mongodb';
import mongoose from 'mongoose';
import path from 'path';
import crypto from 'crypto';
import logger from './logger.js';

// Allowed file extensions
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
  '.blend': 'application/octet-stream'
};

// Get GridFS bucket
const getGridFSBucket = () => {
  const db = mongoose.connection.db;
  return new GridFSBucket(db, { bucketName: 'uploads' });
};

// Upload file to GridFS
export const uploadToGridFS = async (file, userId) => {
  return new Promise((resolve, reject) => {
    try {
      // Check file extension
      const ext = path.extname(file.originalname).toLowerCase();
      if (!ALLOWED_EXTENSIONS[ext]) {
        return reject(new Error(`File type not allowed. Allowed types: ${Object.keys(ALLOWED_EXTENSIONS).join(', ')}`));
      }

      // Check database connection
      if (mongoose.connection.readyState !== 1) {
        return reject(new Error('Database connection not ready'));
      }

      const bucket = getGridFSBucket();
      const filename = crypto.randomBytes(16).toString('hex') + ext;
      
      const uploadStream = bucket.openUploadStream(filename, {
        metadata: {
          originalName: file.originalname,
          uploadedBy: userId,
          uploadDate: new Date(),
          fileType: ext.substring(1).toLowerCase(),
          size: file.size,
          mimeType: ALLOWED_EXTENSIONS[ext] || file.mimetype
        }
      });

      // Handle the upload
      uploadStream.end(file.buffer);

      uploadStream.on('error', (error) => {
        logger.error('GridFS upload error:', error);
        reject(error);
      });

      uploadStream.on('finish', () => {
        logger.info(`File uploaded successfully: ${file.originalname}`);
        resolve({
          id: uploadStream.id,
          filename: filename,
          originalName: file.originalname,
          size: file.size,
          mimeType: ALLOWED_EXTENSIONS[ext] || file.mimetype,
          fileType: ext.substring(1).toLowerCase()
        });
      });

    } catch (error) {
      logger.error('Upload preparation error:', error);
      reject(error);
    }
  });
};

// Download file from GridFS
export const downloadFromGridFS = async (fileId) => {
  return new Promise((resolve, reject) => {
    try {
      const bucket = getGridFSBucket();
      const downloadStream = bucket.openDownloadStream(fileId);
      
      const buffers = [];
      
      downloadStream.on('data', (chunk) => {
        buffers.push(chunk);
      });

      downloadStream.on('error', (error) => {
        reject(error);
      });

      downloadStream.on('end', () => {
        const finalBuffer = Buffer.concat(buffers);
        resolve(finalBuffer);
      });

    } catch (error) {
      reject(error);
    }
  });
};

// Delete file from GridFS
export const deleteFromGridFS = async (fileId) => {
  return new Promise((resolve, reject) => {
    try {
      const bucket = getGridFSBucket();
      bucket.delete(fileId, (error) => {
        if (error) {
          reject(error);
        } else {
          resolve();
        }
      });
    } catch (error) {
      reject(error);
    }
  });
};

// Get file info from GridFS
export const getFileInfo = async (fileId) => {
  return new Promise((resolve, reject) => {
    try {
      const bucket = getGridFSBucket();
      bucket.find({ _id: fileId }).toArray((error, files) => {
        if (error) {
          reject(error);
        } else if (files.length === 0) {
          reject(new Error('File not found'));
        } else {
          resolve(files[0]);
        }
      });
    } catch (error) {
      reject(error);
    }
  });
};
