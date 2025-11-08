import mongoose, { Schema, Document } from 'mongoose';

export interface IAttachment {
  filename: string;
  mimeType: string;
  size: number;
  downloadUrl?: string;
  attachmentId?: string;
}

export interface IEmailData extends Document {
  userEmail: string;
  emailId: string;
  messageId: string;
  threadId?: string;
  sender: string;
  senderEmail: string;
  subject: string;
  body: string;
  bodyHtml?: string;
  snippet?: string;
  processedResult?: Record<string, any>;
  aiPrompt?: string;
  attachments: IAttachment[];
  labels: string[];
  receivedAt: Date;
  processedAt?: Date;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  error?: string;
  createdAt: Date;
  updatedAt: Date;
}

const AttachmentSchema: Schema = new Schema({
  filename: {
    type: String,
    required: true,
  },
  mimeType: {
    type: String,
    required: true,
  },
  size: {
    type: Number,
    required: true,
  },
  downloadUrl: {
    type: String,
  },
  attachmentId: {
    type: String,
  },
}, { _id: false });

const EmailDataSchema: Schema = new Schema(
  {
    userEmail: {
      type: String,
      required: true,
      index: true,
    },
    emailId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    messageId: {
      type: String,
      required: true,
    },
    threadId: {
      type: String,
      index: true,
    },
    sender: {
      type: String,
      required: true,
    },
    senderEmail: {
      type: String,
      required: true,
      index: true,
    },
    subject: {
      type: String,
      required: true,
    },
    body: {
      type: String,
      required: true,
    },
    bodyHtml: {
      type: String,
    },
    snippet: {
      type: String,
    },
    processedResult: {
      type: Schema.Types.Mixed,
    },
    aiPrompt: {
      type: String,
    },
    attachments: [AttachmentSchema],
    labels: [String],
    receivedAt: {
      type: Date,
      required: true,
      index: true,
    },
    processedAt: {
      type: Date,
    },
    status: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed'],
      default: 'pending',
      index: true,
    },
    error: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for common queries
EmailDataSchema.index({ userEmail: 1, receivedAt: -1 });
EmailDataSchema.index({ userEmail: 1, status: 1 });

export default mongoose.model<IEmailData>('EmailData', EmailDataSchema);

