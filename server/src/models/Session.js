import mongoose from 'mongoose';

const participantSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  role: {
    type: String,
    enum: ['owner', 'editor', 'viewer'],
    default: 'viewer'
  },
  joinedAt: {
    type: Date,
    default: Date.now
  }
}, { _id: false });

const cameraStateSchema = new mongoose.Schema({
  position: {
    x: { type: Number, default: 0 },
    y: { type: Number, default: 0 },
    z: { type: Number, default: 5 }
  },
  target: {
    x: { type: Number, default: 0 },
    y: { type: Number, default: 0 },
    z: { type: Number, default: 0 }
  },
  zoom: { type: Number, default: 1 }
}, { _id: false });

const sessionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Session name is required'],
    trim: true,
    maxlength: [100, 'Session name must be less than 100 characters']
  },
  description: {
    type: String,
    maxlength: [500, 'Description must be less than 500 characters']
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  fileId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  frames: [{
    type: mongoose.Schema.Types.ObjectId
  }],
  participants: [participantSchema],
  annotations: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Annotation'
  }],
  drawings: [{
    color: String,
    path: [{
      x: Number,
      y: Number
    }],
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  notes: [{
    content: {
      type: String,
      required: true,
      maxlength: 5000
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    updatedAt: {
      type: Date,
      default: Date.now
    }
  }],
  isPublic: {
    type: Boolean,
    default: false
  },
  cameraState: {
    type: cameraStateSchema,
    default: () => ({})
  },
  settings: {
    maxParticipants: {
      type: Number,
      default: 10
    },
    allowAnnotations: {
      type: Boolean,
      default: true
    },
    allowChat: {
      type: Boolean,
      default: true
    }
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

// Index for faster queries
sessionSchema.index({ owner: 1, createdAt: -1 });
sessionSchema.index({ 'participants.userId': 1 });

// Method to check if user is participant
sessionSchema.methods.isParticipant = function(userId) {
  return this.participants.some(p => p.userId.toString() === userId.toString());
};

// Method to get user role in session
sessionSchema.methods.getUserRole = function(userId) {
  const participant = this.participants.find(p => p.userId.toString() === userId.toString());
  return participant ? participant.role : null;
};

// Method to check if user can edit
sessionSchema.methods.canEdit = function(userId) {
  if (this.owner.toString() === userId.toString()) return true;
  const role = this.getUserRole(userId);
  return role === 'editor' || role === 'owner';
};

const Session = mongoose.model('Session', sessionSchema);

export default Session;
