export * from './types/processed-email.types';
export * from './services/processed-email.service';
export * from './hooks/use-processed-emails';

// Re-export hooks with clear names
export { useGetProcessedEmails, useGetProcessedEmail } from './hooks/use-processed-emails';

