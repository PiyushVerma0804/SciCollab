import mongoose from 'mongoose';
import FileMetadata from '../models/FileMetadata.js';
import { uploadToGridFS } from '../utils/gridfsUpload.js';
import logger from '../utils/logger.js';
import path from 'path';

/**
 * Upload file
 * POST /api/files/upload
 */
export const uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file was uploaded or file upload was aborted'
      });
    }

    logger.info(`Processing file upload: ${req.file.originalname} (${(req.file.size / (1024 * 1024)).toFixed(2)} MB)`);
    
    // Upload file to GridFS
    const uploadedFile = await uploadToGridFS(req.file, req.userId);
    
    // Create file metadata
    const fileMetadata = new FileMetadata({
      filename: uploadedFile.filename,
      originalName: uploadedFile.originalName,
      mimeType: uploadedFile.mimeType,
      size: uploadedFile.size,
      gridFsId: uploadedFile.id,
      uploadedBy: req.userId,
      fileType: uploadedFile.fileType,
      path: `/api/files/${uploadedFile.id}/stream`,
      thumbnail: null,
      dimensions: null,
      status: 'uploaded',
      metadata: {
        encoding: req.file.encoding,
        fieldname: req.file.fieldname,
        size: req.file.size,
        mimetype: req.file.mimetype
      }
    });

    await fileMetadata.save();
    
    logger.info(`File upload completed: ${fileMetadata._id} (${fileMetadata.filename})`);

    // Return success response with file info
    res.status(201).json({
      success: true,
      message: 'File uploaded successfully',
      data: {
        file: {
          _id: fileMetadata._id,
          filename: fileMetadata.filename,
          originalName: fileMetadata.originalName,
          size: fileMetadata.size,
          fileType: fileMetadata.fileType,
          mimeType: fileMetadata.mimeType,
          gridFsId: fileMetadata.gridFsId,
          uploadedBy: fileMetadata.uploadedBy,
          createdAt: fileMetadata.createdAt,
          url: `/api/files/${fileMetadata._id}/stream`
        }
      }
    });
    
  } catch (error) {
    logger.error('File upload error:', error);
    
    // Handle specific error cases
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: Object.values(error.errors).map(err => err.message)
      });
    }
    
    // Handle MongoDB duplicate key error
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A file with this name already exists',
        error: 'File already exists'
      });
    }
    
    // Generic error response
    res.status(500).json({
      success: false,
      message: 'Failed to process file upload',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Get file metadata
 * GET /api/files/:id/metadata
 */
export const getFileMetadata = async (req, res) => {
  try {
    const { id } = req.params;

    const fileMetadata = await FileMetadata.findById(id).populate('uploadedBy', 'name email');
    
    if (!fileMetadata) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    res.json({
      success: true,
      data: {
        file: fileMetadata
      }
    });
  } catch (error) {
    console.error('Get metadata error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get file metadata',
      error: error.message
    });
  }
};

/**
 * Stream file
 * GET /api/files/:id/stream
 */
export const streamFile = async (req, res) => {
  try {
    const { id } = req.params;

    // Find file metadata
    const fileMetadata = await FileMetadata.findById(id);
    
    if (!fileMetadata) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    // Get GridFS bucket
    const db = mongoose.connection.db;
    const bucket = new mongoose.mongo.GridFSBucket(db, {
      bucketName: 'uploads'
    });

    // Check if file exists in GridFS
    const files = await bucket.find({ _id: fileMetadata.gridFsId }).toArray();
    
    if (files.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'File not found in storage'
      });
    }

    // Set headers
    res.set('Content-Type', fileMetadata.mimeType);
    res.set('Content-Disposition', `inline; filename="${fileMetadata.originalName}"`);
    res.set('Content-Length', fileMetadata.size);

    // Stream file
    const downloadStream = bucket.openDownloadStream(fileMetadata.gridFsId);
    
    downloadStream.on('error', (error) => {
      console.error('Stream error:', error);
      if (!res.headersSent) {
        res.status(500).json({
          success: false,
          message: 'Error streaming file'
        });
      }
    });

    downloadStream.pipe(res);
  } catch (error) {
    console.error('Stream file error:', error);
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: 'Failed to stream file',
        error: error.message
      });
    }
  }
};

/**
 * Get user's files
 * GET /api/files/my-files
 */
export const getUserFiles = async (req, res) => {
  try {
    const files = await FileMetadata.find({ uploadedBy: req.userId })
      .sort({ createdAt: -1 })
      .populate('uploadedBy', 'name email');

    res.json({
      success: true,
      data: {
        files,
        count: files.length
      }
    });
  } catch (error) {
    console.error('Get user files error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get files',
      error: error.message
    });
  }
};

/**
 * Delete file
 * DELETE /api/files/:id
 */
export const deleteFile = async (req, res) => {
  try {
    const { id } = req.params;

    const fileMetadata = await FileMetadata.findById(id);
    
    if (!fileMetadata) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    // Check if user owns the file
    if (fileMetadata.uploadedBy.toString() !== req.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this file'
      });
    }

    // Delete from GridFS
    const db = mongoose.connection.db;
    const bucket = new mongoose.mongo.GridFSBucket(db, {
      bucketName: 'uploads'
    });

    await bucket.delete(fileMetadata.gridFsId);

    // Delete metadata
    await FileMetadata.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'File deleted successfully'
    });
  } catch (error) {
    console.error('Delete file error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete file',
      error: error.message
    });
  }
};

export default {
  uploadFile,
  getFileMetadata,
  streamFile,
  getUserFiles,
  deleteFile
};
