/**
 * Default N8N Credential IDs
 * These credentials are used globally for all workflows
 */

export const DEFAULT_CREDENTIALS = {
  // MongoDB account - used for storing email data
  MONGODB: {
    name: 'MongoDB account',
    id: 'T72A7tOVv5zpLPUh',
    type: 'mongoDb',
  },
  
  // Azure OpenAI - Note: Now using HTTP Request with API key from environment
  // Credential ID kept for reference but not actively used in workflows
  AZURE_OPENAI: {
    name: 'Azure Open AI account',
    id: 'OHXuKPP7PfM1Ae4g',
    type: 'azureOpenAI',
    note: 'This credential ID is available but workflows now use HTTP Request with API key from .env (AZURE_OPENAI_API_KEY)',
  },
} as const;

/**
 * Get MongoDB credential ID
 * This is actively used in all workflows
 */
export function getMongoDBCredentialId(): string {
  return DEFAULT_CREDENTIALS.MONGODB.id;
}

/**
 * Get Azure OpenAI credential ID
 * Note: Currently not used in workflows as Azure OpenAI uses HTTP Request with API key
 * Kept for backward compatibility or alternative implementation
 */
export function getAzureOpenAICredentialId(): string {
  return DEFAULT_CREDENTIALS.AZURE_OPENAI.id;
}

/**
 * Get all default credential IDs
 */
export function getAllDefaultCredentials() {
  return {
    mongoCredentialId: DEFAULT_CREDENTIALS.MONGODB.id,
    azureCredentialId: DEFAULT_CREDENTIALS.AZURE_OPENAI.id,
  };
}

