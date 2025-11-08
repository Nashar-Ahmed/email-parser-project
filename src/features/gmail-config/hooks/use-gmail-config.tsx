import { useQueryClient } from '@tanstack/react-query';
import { useToast } from 'hooks/use-toast';
import { useErrorHandler } from 'hooks/use-error-handler';
import { useGlobalMutation, useGlobalQuery } from 'state/query-client/hooks';
import {
  getGmailConfigs,
  getGmailConfig,
  createGmailConfig,
  updateGmailConfig,
  deleteGmailConfig,
  getAIPrompts,
  createAIPrompt,
  updateAIPrompt,
  deleteAIPrompt,
  processEmails,
  getProcessedEmails,
  getConnectedGoogleAccounts,
} from '../services/gmail-config.service';
import {
  GmailConfigFormData,
  AIPrompt,
  GetProcessedEmailsPayload,
} from '../types/gmail-config.types';

/**
 * Hook to fetch all Gmail configurations
 */
export const useGetGmailConfigs = () => {
  return useGlobalQuery({
    queryKey: ['gmailConfigs'],
    queryFn: getGmailConfigs,
  });
};

/**
 * Hook to fetch a single Gmail configuration
 */
export const useGetGmailConfig = (configId: string | null) => {
  return useGlobalQuery({
    queryKey: ['gmailConfig', configId],
    queryFn: () => (configId ? getGmailConfig(configId) : Promise.resolve(null)),
    enabled: !!configId,
  });
};

/**
 * Hook to create a Gmail configuration
 */
export const useCreateGmailConfig = () => {
  const { toast } = useToast();
  const { handleError } = useErrorHandler();
  const queryClient = useQueryClient();

  return useGlobalMutation({
    mutationKey: ['createGmailConfig'],
    mutationFn: createGmailConfig,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gmailConfigs'] });
      toast({
        variant: 'success',
        title: 'Configuration Created',
        description: 'Gmail configuration created successfully',
      });
    },
    onError: (error) => {
      handleError(error, {
        title: 'Create Failed',
        defaultMessage: 'An error occurred while creating the configuration',
      });
    },
  });
};

/**
 * Hook to update a Gmail configuration
 */
export const useUpdateGmailConfig = () => {
  const { toast } = useToast();
  const { handleError } = useErrorHandler();
  const queryClient = useQueryClient();

  return useGlobalMutation({
    mutationKey: ['updateGmailConfig'],
    mutationFn: ({ configId, data }: { configId: string; data: GmailConfigFormData }) =>
      updateGmailConfig(configId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gmailConfigs'] });
      queryClient.invalidateQueries({ queryKey: ['gmailConfig'] });
      toast({
        variant: 'success',
        title: 'Configuration Updated',
        description: 'Gmail configuration updated successfully',
      });
    },
    onError: (error) => {
      handleError(error, {
        title: 'Update Failed',
        defaultMessage: 'An error occurred while updating the configuration',
      });
    },
  });
};

/**
 * Hook to delete a Gmail configuration
 */
export const useDeleteGmailConfig = () => {
  const { toast } = useToast();
  const { handleError } = useErrorHandler();
  const queryClient = useQueryClient();

  return useGlobalMutation({
    mutationKey: ['deleteGmailConfig'],
    mutationFn: deleteGmailConfig,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gmailConfigs'] });
      toast({
        variant: 'success',
        title: 'Configuration Deleted',
        description: 'Gmail configuration deleted successfully',
      });
    },
    onError: (error) => {
      handleError(error, {
        title: 'Delete Failed',
        defaultMessage: 'An error occurred while deleting the configuration',
      });
    },
  });
};

/**
 * Hook to fetch connected Google accounts
 */
export const useGetConnectedAccounts = () => {
  return useGlobalQuery({
    queryKey: ['connectedAccounts'],
    queryFn: getConnectedGoogleAccounts,
    retry: 2,
    staleTime: 2 * 60 * 1000, // 2 minutes
    refetchOnMount: true,
    refetchOnWindowFocus: false,
  });
};

/**
 * Hook to fetch AI prompts
 * Only fetches when a connected account exists
 */
export const useGetAIPrompts = (enabled = true) => {
  return useGlobalQuery({
    queryKey: ['aiPrompts'],
    queryFn: getAIPrompts,
    enabled,
    retry: 2,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnMount: true,
    refetchOnWindowFocus: false,
  });
};

/**
 * Hook to create an AI prompt
 */
export const useCreateAIPrompt = () => {
  const { toast } = useToast();
  const { handleError } = useErrorHandler();
  const queryClient = useQueryClient();

  return useGlobalMutation({
    mutationKey: ['createAIPrompt'],
    mutationFn: createAIPrompt,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['aiPrompts'] });
      toast({
        variant: 'success',
        title: 'Prompt Created',
        description: 'AI prompt created successfully',
      });
    },
    onError: (error) => {
      handleError(error, {
        title: 'Create Failed',
        defaultMessage: 'An error occurred while creating the prompt',
      });
    },
  });
};

/**
 * Hook to update an AI prompt
 */
export const useUpdateAIPrompt = () => {
  const { toast } = useToast();
  const { handleError } = useErrorHandler();
  const queryClient = useQueryClient();

  return useGlobalMutation({
    mutationKey: ['updateAIPrompt'],
    mutationFn: ({ promptId, data }: { promptId: string; data: Omit<AIPrompt, 'itemId' | 'createdDate' | 'lastUpdatedDate'> }) =>
      updateAIPrompt(promptId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['aiPrompts'] });
      toast({
        variant: 'success',
        title: 'Prompt Updated',
        description: 'AI prompt updated successfully',
      });
    },
    onError: (error) => {
      handleError(error, {
        title: 'Update Failed',
        defaultMessage: 'An error occurred while updating the prompt',
      });
    },
  });
};

/**
 * Hook to delete an AI prompt
 */
export const useDeleteAIPrompt = () => {
  const { toast } = useToast();
  const { handleError } = useErrorHandler();
  const queryClient = useQueryClient();

  return useGlobalMutation({
    mutationKey: ['deleteAIPrompt'],
    mutationFn: deleteAIPrompt,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['aiPrompts'] });
      toast({
        variant: 'success',
        title: 'Prompt Deleted',
        description: 'AI prompt deleted successfully',
      });
    },
    onError: (error) => {
      handleError(error, {
        title: 'Delete Failed',
        defaultMessage: 'An error occurred while deleting the prompt',
      });
    },
  });
};

/**
 * Hook to process emails
 */
export const useProcessEmails = () => {
  const { toast } = useToast();
  const { handleError } = useErrorHandler();

  return useGlobalMutation({
    mutationKey: ['processEmails'],
    mutationFn: processEmails,
    onSuccess: (data) => {
      toast({
        variant: 'success',
        title: 'Emails Processed',
        description: `Successfully processed ${data.processedCount} email(s)`,
      });
    },
    onError: (error) => {
      handleError(error, {
        title: 'Process Failed',
        defaultMessage: 'An error occurred while processing emails',
      });
    },
  });
};

/**
 * Hook to fetch processed emails
 */
export const useGetProcessedEmails = (payload: GetProcessedEmailsPayload) => {
  return useGlobalQuery({
    queryKey: ['processedEmails', payload],
    queryFn: () => getProcessedEmails(payload),
  });
};
