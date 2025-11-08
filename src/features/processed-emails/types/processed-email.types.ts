export interface ProcessedEmail {
  _id: string;
  userEmail: string;
  emailId: string;
  messageId: string;
  threadId?: string;
  sender: string;
  senderAddress: string;
  subject: string;
  body: string;
  actualContent?: string;
  summarizedContent?: string;
  snippet?: string;
  category?: string;
  priority?: string;
  sentiment?: string;
  actionItems?: string[];
  tags?: string[];
  attachments: Array<{
    filename: string;
    mimeType: string;
    size: number;
    url?: string;
  }>;
  hasAttachments?: boolean;
  attachmentCount?: number;
  receivedAt: string;
  processedAt?: string;
  status: 'pending' | 'processing' | 'completed' | 'processed' | 'failed';
  error?: string;
  aiPrompt?: string;
  processedResult?: any;
  createdAt: string;
  updatedAt: string;
}

export interface ProcessedEmailFilter {
  status?: string;
  senderEmail?: string;
  processingStatus?: 'success' | 'failed' | 'pending';
  dateFrom?: string;
  dateTo?: string;
  search?: string;
}

export interface GetProcessedEmailsPayload {
  page: number;
  pageSize: number;
  filter?: ProcessedEmailFilter;
}

