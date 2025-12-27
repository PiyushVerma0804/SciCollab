import mongoose from 'mongoose';

const fileMetadataSchema = new mongoose.Schema({
  filename: {
    type: String,
    required: true
  },
  originalName: {
    type: String,
    required: true
  },
  mimeType: {
    type: String,
    required: true
  },
  size: {
    type: Number,
    required: true
  },
  gridFsId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  fileType: {
    type: String,
    required: true
  },
  isProcessed: {
    type: Boolean,
    default: true
  },
  thumbnail: {
    type: String // Base64 or URL to thumbnail
  },
  metadata: {
    vertexCount: Number,
    faceCount: Number,
    boundingBox: {
      min: { x: Number, y: Number, z: Number },
      max: { x: Number, y: Number, z: Number }
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for faster queries
fileMetadataSchema.index({ uploadedBy: 1, createdAt: -1 });
fileMetadataSchema.index({ gridFsId: 1 });
fileMetadataSchema.index({ fileType: 1 });

const FileMetadata = mongoose.model('FileMetadata', fileMetadataSchema);

export default FileMetadata;
