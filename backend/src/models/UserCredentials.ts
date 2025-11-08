import mongoose, { Schema, Document } from 'mongoose';

export interface IUserCredentials extends Document {
  email: string;
  accessToken: string;
  refreshToken: string;
  tokenExpiry?: Date;
  scopes: string[];
  isActive: boolean;
  workflowId?: string;
  n8nCredentials?: {
    gmailCredentialId?: string;
    mongoCredentialId?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const UserCredentialsSchema: Schema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    accessToken: {
      type: String,
      required: true,
    },
    refreshToken: {
      type: String,
      required: true,
    },
    tokenExpiry: {
      type: Date,
    },
    scopes: {
      type: [String],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    workflowId: {
      type: String,
      index: true,
    },
    n8nCredentials: {
      type: {
        gmailCredentialId: String,
        mongoCredentialId: String,
      },
      required: false,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
UserCredentialsSchema.index({ email: 1, isActive: 1 });

export default mongoose.model<IUserCredentials>('UserCredentials', UserCredentialsSchema);

