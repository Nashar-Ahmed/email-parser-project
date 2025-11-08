import { clients } from 'lib/https';
import {
  GmailConfig,
  GmailConfigFormData,
  AIPrompt,
  ProcessEmailPayload,
  ProcessedEmail,
  GetProcessedEmailsPayload,
} from '../types/gmail-config.types';

/**
 * Get all Gmail configurations
 */
export const getGmailConfigs = async (): Promise<GmailConfig[]> => {
  const res = await clients.get<{ data: GmailConfig[] }>('/gmail/v1/Config/GetConfigs');
  return res.data;
};

/**
 * Get a single Gmail configuration by ID
 */
export const getGmailConfig = async (configId: string): Promise<GmailConfig> => {
  const res = await clients.get<{ data: GmailConfig }>(`/gmail/v1/Config/GetConfig/${configId}`);
  return res.data;
};

/**
 * Create a new Gmail configuration
 */
export const createGmailConfig = async (
  data: GmailConfigFormData
): Promise<{ itemId: string; isSuccess: boolean; errors?: unknown }> => {
  return clients.post<{ itemId: string; isSuccess: boolean; errors?: unknown }>(
    '/gmail/v1/Config/Create',
    JSON.stringify(data)
  );
};

/**
 * Update an existing Gmail configuration
 */
export const updateGmailConfig = async (
  configId: string,
  data: GmailConfigFormData
): Promise<{ itemId: string; isSuccess: boolean; errors?: unknown }> => {
  return clients.post<{ itemId: string; isSuccess: boolean; errors?: unknown }>(
    `/gmail/v1/Config/Update/${configId}`,
    JSON.stringify(data)
  );
};

/**
 * Delete a Gmail configuration
 */
export const deleteGmailConfig = async (
  configId: string
): Promise<{ isSuccess: boolean; errors?: unknown }> => {
  return clients.delete<{ isSuccess: boolean; errors?: unknown }>(
    `/gmail/v1/Config/Delete/${configId}`
  );
};

/**
 * Get AI prompts for the connected user
 */
export const getAIPrompts = async (): Promise<AIPrompt[]> => {
  // Get the first connected account's email
  const accounts = await getConnectedGoogleAccounts();
  if (accounts.length === 0) {
    return [];
  }
  
  const userEmail = accounts[0].email;
  const response = await fetch(`http://localhost:5000/api/prompts?userEmail=${encodeURIComponent(userEmail)}`);
  const data = await response.json();
  
  if (data.success && data.data) {
    // Map backend format to frontend format
    return data.data.map((item: any) => ({
      itemId: item._id,
      prompt: item.prompt,
      description: item.description,
      isDefault: item.isDefault,
      isActive: item.isActive,
      createdDate: item.createdAt,
      lastUpdatedDate: item.updatedAt,
    }));
  }
  
  return [];
};

/**
 * Create an AI prompt
 */
export const createAIPrompt = async (
  data: { prompt: string; description?: string }
): Promise<{ itemId: string; isSuccess: boolean; errors?: unknown }> => {
  // Get the first connected account's email
  const accounts = await getConnectedGoogleAccounts();
  if (accounts.length === 0) {
    throw new Error('No Gmail account connected');
  }
  
  const userEmail = accounts[0].email;
  const response = await fetch('http://localhost:5000/api/prompts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userEmail,
      name: data.description || 'Untitled Prompt',
      prompt: data.prompt,
      description: data.description,
    }),
  });
  
  const result = await response.json();
  
  if (result.success) {
    return {
      itemId: result.data._id,
      isSuccess: true,
    };
  }
  
  throw new Error(result.message || 'Failed to create prompt');
};

/**
 * Update an AI prompt
 */
export const updateAIPrompt = async (
  promptId: string,
  data: Omit<AIPrompt, 'itemId' | 'createdDate' | 'lastUpdatedDate'>
): Promise<{ itemId: string; isSuccess: boolean; errors?: unknown }> => {
  return clients.post<{ itemId: string; isSuccess: boolean; errors?: unknown }>(
    `/gmail/v1/AIPrompt/Update/${promptId}`,
    JSON.stringify(data)
  );
};

/**
 * Delete an AI prompt
 */
export const deleteAIPrompt = async (promptId: string): Promise<{ isSuccess: boolean }> => {
  // Get the first connected account's email
  const accounts = await getConnectedGoogleAccounts();
  if (accounts.length === 0) {
    throw new Error('No Gmail account connected');
  }
  
  const userEmail = accounts[0].email;
  const response = await fetch(`http://localhost:5000/api/prompts/${promptId}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userEmail }),
  });
  
  const result = await response.json();
  
  if (result.success) {
    return { isSuccess: true };
  }
  
  throw new Error(result.message || 'Failed to delete prompt');
};

/**
 * Process emails using Gmail config and AI prompt
 */
export const processEmails = async (
  payload: ProcessEmailPayload
): Promise<{ isSuccess: boolean; processedCount: number; errors?: unknown }> => {
  return clients.post<{ isSuccess: boolean; processedCount: number; errors?: unknown }>(
    '/gmail/v1/Process/ProcessEmails',
    JSON.stringify(payload)
  );
};

/**
 * Get processed emails
 */
export const getProcessedEmails = async (
  payload: GetProcessedEmailsPayload
): Promise<{ data: ProcessedEmail[]; totalCount: number }> => {
  return clients.post<{ data: ProcessedEmail[]; totalCount: number }>(
    '/gmail/v1/Process/GetProcessedEmails',
    JSON.stringify(payload)
  );
};

/**
 * Get Google OAuth connection status
 */
export const getGoogleAuthStatus = async (
  email?: string
): Promise<{ success: boolean; data?: { email: string; isActive: boolean; hasRefreshToken: boolean; createdAt: string; updatedAt: string } }> => {
  const url = email ? `http://localhost:5000/api/auth/status?email=${encodeURIComponent(email)}` : 'http://localhost:5000/api/auth/status';
  const response = await fetch(url);
  return response.json();
};

/**
 * Get all connected Google accounts
 */
export const getConnectedGoogleAccounts = async (): Promise<{ email: string; isActive: boolean; createdAt?: string }[]> => {
  try {
    const response = await fetch('http://localhost:5000/api/auth/connected-accounts');
    const data = await response.json();
    return data.success ? data.data : [];
  } catch (error) {
    return [];
  }
};

/**
 * Revoke Google OAuth credentials
 */
export const revokeGoogleAuth = async (email: string): Promise<{ success: boolean; message: string }> => {
  const response = await fetch('http://localhost:5000/api/auth/revoke', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  return response.json();
};

/**
 * Start n8n workflow for email automation
 */
export const startWorkflow = async (email: string, aiPromptId?: string): Promise<{ success: boolean; data?: any; message?: string }> => {
  const response = await fetch('http://localhost:5000/api/workflows/start', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, aiPromptId }),
  });
  return response.json();
};

/**
 * Stop n8n workflow for email automation
 */
export const stopWorkflow = async (email: string): Promise<{ success: boolean; message: string }> => {
  const response = await fetch('http://localhost:5000/api/workflows/stop', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email }),
  });
  return response.json();
};

/**
 * Get workflow status for a user
 */
export const getWorkflowStatus = async (email: string): Promise<{ success: boolean; data?: any }> => {
  const response = await fetch(`http://localhost:5000/api/workflows/status?email=${encodeURIComponent(email)}`);
  return response.json();
};
