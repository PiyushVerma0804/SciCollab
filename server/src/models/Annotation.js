import mongoose from 'mongoose';

const annotationSchema = new mongoose.Schema({
  sessionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Session',
    required: true,
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['point', 'area', 'measurement', 'note'],
    default: 'point'
  },
  coords: {
    x: { type: Number, required: true },
    y: { type: Number, required: true },
    z: { type: Number, required: true }
  },
  color: {
    type: String,
    default: '#ff0000',
    match: [/^#[0-9A-Fa-f]{6}$/, 'Invalid hex color']
  },
  text: {
    type: String,
    maxlength: [1000, 'Annotation text must be less than 1000 characters'],
    trim: true
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for efficient queries
annotationSchema.index({ sessionId: 1, createdAt: -1 });
annotationSchema.index({ userId: 1 });

// Method to sanitize text (prevent XSS)
annotationSchema.pre('save', function(next) {
  if (this.text) {
    // Basic XSS prevention - strip HTML tags
    this.text = this.text.replace(/<[^>]*>/g, '');
  }
  next();
});

const Annotation = mongoose.model('Annotation', annotationSchema);

export default Annotation;
