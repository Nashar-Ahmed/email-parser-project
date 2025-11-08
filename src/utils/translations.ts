/**
 * Translation helper - returns English text directly
 * This replaces i18n functionality with direct English text
 */
export const getTranslation = (key: string): string => {
  // Common translations mapping
  const translations: Record<string, string> = {
    // Menu items
    'IAM': 'IAM',
    'GMAIL_CONFIG': 'Gmail Configuration',
    
    // Gmail Config
    'GMAIL_CONFIGURATION': 'Gmail Configuration',
    'CONFIGURE_GMAIL_FOR_N8N_AUTOMATION': 'Configure Gmail for n8n automation',
    'ADD_CONFIG': 'Add Configuration',
    'GMAIL_CONFIGURATIONS': 'Gmail Configurations',
    'MANAGE_YOUR_GMAIL_CONFIGURATIONS': 'Manage your Gmail configurations',
    'LOADING': 'Loading',
    'NO_CONFIGURATIONS_FOUND': 'No configurations found',
    'ACTIVE': 'Active',
    'INACTIVE': 'Inactive',
    'CLIENT_ID': 'Client ID',
    'SELECTED': 'Selected',
    'SELECT': 'Select',
    'AI_PROMPT_CONFIGURATION': 'AI Prompt Configuration',
    'CONFIGURE_AI_INSTRUCTIONS_FOR_EMAIL_PROCESSING': 'Configure AI instructions for email processing',
    'RUN_AUTOMATION': 'Run Automation',
    'PROCESS_EMAILS_USING_SELECTED_CONFIGURATION_AND_AI_PROMPT': 'Process emails using selected configuration and AI prompt',
    'SELECTED_CONFIG': 'Selected Config',
    'NO_CONFIG_SELECTED': 'No configuration selected',
    'PROMPT_READY': 'Prompt ready',
    'NO_PROMPT_ENTERED': 'No prompt entered',
    'PROCESSING': 'Processing',
    'DELETE_CONFIGURATION': 'Delete Configuration',
    'ARE_YOU_SURE_YOU_WANT_TO_DELETE_THIS_CONFIGURATION': 'Are you sure you want to delete this configuration?',
    'PROMPT_SAVED': 'Prompt Saved',
    'AI_PROMPT_SAVED_SUCCESSFULLY': 'AI prompt saved successfully',
    'ERROR': 'Error',
    'PLEASE_SELECT_A_GMAIL_CONFIGURATION': 'Please select a Gmail configuration',
    'PLEASE_ENTER_AN_AI_PROMPT': 'Please enter an AI prompt',
    
    // Processed Emails
    'VIEW_ALL_PROCESSED_EMAILS_FROM_AUTOMATION': 'View all processed emails from automation',
    'SUBJECT': 'Subject',
    'FROM': 'From',
    'DATE': 'Date',
    'STATUS': 'Status',
    'PROCESSED_DATE': 'Processed Date',
    'SUCCESS': 'Success',
    'FAILED': 'Failed',
    'PENDING': 'Pending',
    'NO_SUBJECT': 'No Subject',
    'FILTER_BY_STATUS': 'Filter by Status',
    'FILTER_BY_FROM': 'Filter by From',
    'FILTER_BY_SUBJECT': 'Filter by Subject',
    'ENTER_STATUS': 'Enter status',
    'ENTER_EMAIL_ADDRESS': 'Enter email address',
    'ENTER_SUBJECT': 'Enter subject',
    'ERROR_LOADING_PROCESSED_EMAILS': 'Error loading processed emails',
    
    // Common
    'CANCEL': 'Cancel',
    'SAVE': 'Save',
    'SAVING': 'Saving',
    'UPDATE': 'Update',
    'CREATE': 'Create',
    'EDIT': 'Edit',
    'DELETE': 'Delete',
    'EMAIL_ADDRESS': 'Email Address',
    'CLIENT_SECRET': 'Client Secret',
    'ENTER_CLIENT_SECRET': 'Enter client secret',
    'REFRESH_TOKEN': 'Refresh Token',
    'ENTER_REFRESH_TOKEN': 'Enter refresh token',
    'ENTER_CLIENT_ID': 'Enter client ID',
    'ENABLE_THIS_CONFIGURATION': 'Enable this configuration',
    'INVALID_EMAIL_FORMAT': 'Invalid email format',
    'CLIENT_ID_REQUIRED': 'Client ID is required',
    'CLIENT_SECRET_REQUIRED': 'Client Secret is required',
    'REFRESH_TOKEN_REQUIRED': 'Refresh Token is required',
    
    // AI Prompt
    'AI_PROMPT': 'AI Prompt',
    'ENTER_AI_PROMPT_PLACEHOLDER': 'Example: Analyze this email and extract key information, respond with action items, or categorize it...',
    'AI_PROMPT_DESCRIPTION': 'Enter instructions for the AI on how to process emails. This will be used for n8n automation.',
    'PROMPT_DESCRIPTION': 'Prompt Description',
    'ENTER_DESCRIPTION_FOR_THIS_PROMPT': 'Enter description for this prompt',
    'SAVE_PROMPT': 'Save Prompt',
    'SAVED_PROMPTS': 'Saved Prompts',
    'NO_DESCRIPTION': 'No Description',
  };
  
  return translations[key] || key;
};

