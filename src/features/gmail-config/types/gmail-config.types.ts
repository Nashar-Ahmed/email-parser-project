export interface GmailConfig {
  itemId?: string;
  email: string;
  clientId: string;
  clientSecret: string;
  refreshToken: string;
  accessToken?: string;
  isActive: boolean;
  createdDate?: string;
  lastUpdatedDate?: string;
}

export interface GmailConfigFormData {
  email: string;
  clientId: string;
  clientSecret: string;
  refreshToken: string;
  isActive: boolean;
}

export interface AIPrompt {
  itemId?: string;
  prompt: string;
  description?: string;
  isDefault?: boolean;
  isActive?: boolean;
  createdDate?: string;
  lastUpdatedDate?: string;
}

export interface ProcessedEmail {
  itemId: string;
  emailId: string;
  subject: string;
  from: string;
  to: string;
  date: string;
  processedDate: string;
  status: 'success' | 'failed' | 'pending';
  aiResponse?: string;
  error?: string;
  metadata?: Record<string, unknown>;
}

export interface ProcessEmailPayload {
  gmailConfigId: string;
  aiPromptId?: string;
  aiPrompt?: string;
  limit?: number;
}

export interface GetProcessedEmailsPayload {
  page: number;
  pageSize: number;
  filter?: {
    status?: string;
    from?: string;
    subject?: string;
  };
}
