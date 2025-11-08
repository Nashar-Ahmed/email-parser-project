import { useGlobalQuery } from 'state/query-client/hooks';
import { getProcessedEmails, getProcessedEmail } from '../services/processed-email.service';
import { GetProcessedEmailsPayload } from '../types/processed-email.types';

export const PROCESSED_EMAILS_QUERY_KEY = ['processed-emails'];

/**
 * Hook to fetch processed emails
 */
export const useGetProcessedEmails = (payload: GetProcessedEmailsPayload) => {
  return useGlobalQuery({
    queryKey: [...PROCESSED_EMAILS_QUERY_KEY, payload],
    queryFn: () => getProcessedEmails(payload),
  });
};

/**
 * Hook to fetch a single processed email
 */
export const useGetProcessedEmail = (emailId: string | null) => {
  return useGlobalQuery({
    queryKey: [...PROCESSED_EMAILS_QUERY_KEY, emailId],
    queryFn: () => getProcessedEmail(emailId!),
    enabled: !!emailId,
  });
};

