import mongoose, { Schema, Document } from 'mongoose';

export interface IAIPrompt extends Document {
  userEmail: string;
  name: string;
  prompt: string;
  description?: string;
  isActive: boolean;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AIPromptSchema: Schema = new Schema(
  {
    userEmail: {
      type: String,
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    prompt: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Ensure only one default prompt per user
AIPromptSchema.index({ userEmail: 1, isDefault: 1 }, { unique: true, sparse: true });

export default mongoose.model<IAIPrompt>('AIPrompt', AIPromptSchema);

