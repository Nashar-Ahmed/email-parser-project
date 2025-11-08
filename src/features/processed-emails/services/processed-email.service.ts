import { GetProcessedEmailsPayload, ProcessedEmail } from '../types/processed-email.types';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000';

/**
 * Fetches processed emails with pagination and filtering
 */
export const getProcessedEmails = async (payload: GetProcessedEmailsPayload) => {
  const params = new URLSearchParams({
    email: 'bijoy.ruet.cse13@gmail.com', // TODO: Get from auth context
    page: (payload.page + 1).toString(), // Backend uses 1-based pagination
    limit: payload.pageSize.toString(),
  });

  if (payload.filter?.status) {
    params.append('status', payload.filter.status);
  }
  if (payload.filter?.senderEmail) {
    params.append('senderEmail', payload.filter.senderEmail);
  }

  const response = await fetch(`${BACKEND_URL}/api/emails?${params.toString()}`);
  
  if (!response.ok) {
    throw new Error('Failed to fetch processed emails');
  }
  
  const data = await response.json();
  
  return {
    data: data.data.emails,
    totalCount: data.data.pagination.total,
  };
};

/**
 * Fetches a single processed email by ID
 */
export const getProcessedEmail = async (emailId: string): Promise<ProcessedEmail> => {
  const email = 'bijoy.ruet.cse13@gmail.com'; // TODO: Get from auth context
  const response = await fetch(`${BACKEND_URL}/api/emails/${emailId}?email=${email}`);
  
  if (!response.ok) {
    throw new Error('Failed to fetch email');
  }
  
  const data = await response.json();
  return data.data;
};

