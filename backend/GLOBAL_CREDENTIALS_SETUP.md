# 🔐 Global Credentials Configuration

## Overview

Your backend is now configured to use **global default credentials** for MongoDB and Azure OpenAI across all workflows. This means every new workflow will automatically use these pre-configured credentials.

## Default Credentials

### 1. MongoDB Account ✅ ACTIVELY USED
- **Name**: MongoDB account
- **Credential ID**: `T72A7tOVv5zpLPUh`
- **Type**: `mongoDb`
- **Usage**: Stores all processed email data
- **Implementation**: Used directly in workflow MongoDB nodes

### 2. Azure OpenAI Account 📝 REFERENCE ONLY
- **Name**: Azure Open AI account  
- **Credential ID**: `OHXuKPP7PfM1Ae4g`
- **Type**: `azureOpenAI`
- **Usage**: AI-powered email analysis and categorization
- **Implementation**: **Now uses HTTP Request node with API key from `.env`** instead of n8n credential
- **Environment Variables Required**:
  - `AZURE_OPENAI_API_KEY`: Your Azure OpenAI API key
  - `AZURE_OPENAI_ENDPOINT`: Your Azure OpenAI endpoint URL
  - `AZURE_OPENAI_MODEL`: Model deployment name (e.g., `gpt-4.1-mini`)

## How It Works

### Workflow Creation Flow

When a user starts a new workflow:

1. **Gmail Credentials**: Created per user (each Gmail account needs its own OAuth credentials)
2. **MongoDB Credentials**: ✅ Uses global default (`T72A7tOVv5zpLPUh`)
3. **Azure OpenAI**: ✅ Uses HTTP Request with API key from environment variables

```
User clicks "Start Automation"
         ↓
Create/Reuse Gmail OAuth credentials (per user)
         ↓
Use default MongoDB credential (T72A7tOVv5zpLPUh)
         ↓
Inject Azure OpenAI API key from environment (.env)
         ↓
Generate workflow with MongoDB credential & Azure API config
         ↓
Activate workflow in n8n
```

## Files Modified

### 1. Configuration File
**`backend/src/config/defaultCredentials.ts`**
- Centralized storage of default credential IDs
- Helper functions to retrieve credential IDs
- Easy to update if credential IDs change

### 2. N8N Service
**`backend/src/services/n8n.service.ts`**
- Updated `createWorkflow()` to use default MongoDB and Azure OpenAI credentials
- Updated `createWorkflowWithStoredCredentials()` for consistency
- No longer creates new MongoDB credentials for each workflow
- Logs show which credentials are being used

### 3. Workflow Template
**`backend/src/templates/gmail-workflow-with-credentials.template.ts`**
- Updated template matching your custom workflow structure
- Uses HTTP Request node for Azure OpenAI (instead of credential-based node)
- API key injected from environment variables (`AZURE_OPENAI_API_KEY`)
- MongoDB credential ID embedded in template (`T72A7tOVv5zpLPUh`)
- Improved data extraction (handles `Subject` and `From` fields with capital letters)
- MongoDB fields specified explicitly for better data structure control
- Better AI response parsing and error handling

## Benefits

✅ **Consistency**: All workflows use the same MongoDB and Azure OpenAI accounts  
✅ **Simplified Management**: Update credentials in one place  
✅ **No Duplicate Credentials**: Prevents creating multiple MongoDB credentials  
✅ **Better Organization**: Clear separation between user-specific (Gmail) and shared (MongoDB, Azure) credentials  
✅ **Cost Efficiency**: Single Azure OpenAI account for all users  

## Updating Credentials

If you need to change the default credential IDs in the future:

1. Open `backend/src/config/defaultCredentials.ts`
2. Update the credential IDs:

```typescript
export const DEFAULT_CREDENTIALS = {
  MONGODB: {
    name: 'MongoDB account',
    id: 'YOUR_NEW_MONGODB_CREDENTIAL_ID', // Update here
    type: 'mongoDb',
  },
  
  AZURE_OPENAI: {
    name: 'Azure Open AI account',
    id: 'YOUR_NEW_AZURE_CREDENTIAL_ID', // Update here
    type: 'azureOpenAI',
  },
} as const;
```

3. Restart your backend server
4. All new workflows will use the updated credentials

## Verifying Setup

### Check Logs
When creating a workflow, you should see:
```
✓ Using default MongoDB credential: T72A7tOVv5zpLPUh
Generating workflow from template...
Creating workflow in n8n...
✅ Workflow created with ID: [workflow-id]
```

### Test Workflow Creation
1. Authenticate a user with Gmail
2. Start a new workflow
3. Check n8n workflow:
   - **Gmail Trigger node**: User-specific credential (created per user)
   - **AI Analysis node**: HTTP Request with Azure OpenAI endpoint and API key
   - **Save to MongoDB node**: Should use credential `T72A7tOVv5zpLPUh`
4. Verify in n8n UI:
   - Open the workflow
   - Check the "AI Analysis" node - should be an HTTP Request node
   - Check the "Save to MongoDB" node - should show "MongoDB account" credential

## Technical Details

### Credential Types in n8n

- **Gmail**: `gmailOAuth2` - User-specific OAuth2 credentials (created per user)
- **MongoDB**: `mongoDb` - Connection string-based credential (global: `T72A7tOVv5zpLPUh`)
- **Azure OpenAI**: HTTP Request node - Uses API key from `.env` file directly (no n8n credential needed)

### Template Structure

The new template (`gmail-workflow-with-credentials.template.ts`) includes:

1. **Gmail Trigger**: Polls for new emails every minute using user's Gmail OAuth
2. **Extract Data**: JavaScript code to parse email fields (`Subject`, `From`, email body)
3. **AI Analysis**: HTTP Request node calling Azure OpenAI API with API key
   - Method: POST
   - Headers: `api-key` and `Content-Type`
   - Body: JSON with messages array for chat completion
4. **Prepare Data**: JavaScript code to format AI response and extract category/summary
5. **Save to MongoDB**: Stores processed data using MongoDB credential (`T72A7tOVv5zpLPUh`)
   - Fields: `emailId, subject, senderAddress, category, summarizedContent, actualContent, userEmail, receivedAt, processedAt, status`

All nodes are properly connected in a linear flow with updated positioning.

## Important Notes

⚠️ **Gmail Credentials**: These are still created per user (required for OAuth)  
⚠️ **MongoDB Credential**: The default credential `T72A7tOVv5zpLPUh` is NOT deleted when workflows are stopped  
⚠️ **Azure OpenAI**: Now uses HTTP Request with API key from `.env` - no n8n credential needed  
⚠️ **Existing Workflows**: Only new workflows will use this template; existing workflows keep their current structure  
⚠️ **Environment Variables**: Ensure `AZURE_OPENAI_API_KEY`, `AZURE_OPENAI_ENDPOINT`, and `AZURE_OPENAI_MODEL` are set in your `.env` file  

## Support

If you encounter issues:
1. Verify credentials exist in n8n with the correct IDs
2. Check n8n logs for authentication errors
3. Ensure credentials have proper permissions
4. Verify n8n API key is correctly configured in `.env`

