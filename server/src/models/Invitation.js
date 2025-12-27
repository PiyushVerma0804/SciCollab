import mongoose from 'mongoose';

const invitationSchema = new mongoose.Schema({
  token: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  sessionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Session',
    required: true
  },
  invitedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  email: {
    type: String,
    trim: true,
    lowercase: true
  },
  role: {
    type: String,
    enum: ['viewer', 'editor'],
    default: 'viewer'
  },
  expiresAt: {
    type: Date,
    required: true,
    index: true
  },
  usedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  usedAt: {
    type: Date
  },
  maxUses: {
    type: Number,
    default: 1 // -1 for unlimited
  },
  usesCount: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  metadata: {
    ipAddress: String,
    userAgent: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for faster queries
invitationSchema.index({ sessionId: 1, isActive: 1 });
invitationSchema.index({ token: 1, isActive: 1 });
invitationSchema.index({ expiresAt: 1 });

// Method to check if invitation is valid
invitationSchema.methods.isValid = function() {
  if (!this.isActive) return false;
  if (new Date() > this.expiresAt) return false;
  if (this.maxUses > 0 && this.usesCount >= this.maxUses) return false;
  return true;
};

// Method to mark invitation as used
invitationSchema.methods.markUsed = async function(userId) {
  this.usesCount += 1;
  this.usedBy = userId;
  this.usedAt = new Date();
  
  // Deactivate if max uses reached
  if (this.maxUses > 0 && this.usesCount >= this.maxUses) {
    this.isActive = false;
  }
  
  await this.save();
};

// Static method to clean expired invitations
invitationSchema.statics.cleanExpired = async function() {
  const result = await this.updateMany(
    { expiresAt: { $lt: new Date() }, isActive: true },
    { $set: { isActive: false } }
  );
  return result;
};

const Invitation = mongoose.model('Invitation', invitationSchema);

export default Invitation;
