import mongoose, { Schema, Document } from 'mongoose';

export interface IN8nCredentials extends Document {
  credentialId: string;
  credentialName: string;
  credentialType: string; // 'mongoDb', 'gmailOAuth2', 'googleOAuth2Api', etc.
  description?: string;
  metadata?: {
    environment?: string;
    connectionString?: string; // Store masked/partial connection string for reference
    createdBy?: string;
    [key: string]: any;
  };
  isActive: boolean;
  lastUsed?: Date;
  usageCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const N8nCredentialsSchema: Schema = new Schema(
  {
    credentialId: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
    },
    credentialName: {
      type: String,
      required: true,
      index: true,
      trim: true,
    },
    credentialType: {
      type: String,
      required: true,
      enum: ['mongoDb', 'gmailOAuth2', 'googleOAuth2Api', 'google', 'other'],
      default: 'other',
    },
    description: {
      type: String,
      trim: true,
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    lastUsed: {
      type: Date,
    },
    usageCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for efficient queries
N8nCredentialsSchema.index({ credentialType: 1, isActive: 1 });
N8nCredentialsSchema.index({ credentialName: 1, credentialType: 1 });

// Method to increment usage count
N8nCredentialsSchema.methods.recordUsage = function() {
  this.usageCount += 1;
  this.lastUsed = new Date();
  return this.save();
};

// Static method to find credential by email and type
N8nCredentialsSchema.statics.findByEmailAndType = function(
  email: string,
  credentialType: string | string[]
) {
  const types = Array.isArray(credentialType) ? credentialType : [credentialType];
  
  return this.findOne({
    credentialName: { $regex: email, $options: 'i' },
    credentialType: { $in: types },
    isActive: true,
  }).sort({ createdAt: -1 });
};

export default mongoose.model<IN8nCredentials>('N8nCredentials', N8nCredentialsSchema);

