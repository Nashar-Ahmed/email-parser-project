# N8N Gmail Credential Automation

## Overview

Smart Gmail OAuth2 credential management for n8n with multiple fallback strategies:
1. Reuse existing credentials from MongoDB
2. Link manually created credentials from n8n
3. Attempt automatic creation (if supported)
4. Fall back to default credential from environment

## What Was Implemented

### 1. N8N Service Enhancements (`backend/src/services/n8n.service.ts`)

#### New Methods Added:

- **`createGmailCredentialAndStore()`** - Main public method for credential creation
  - Accepts email, accessToken, refreshToken, expiryDate
  - Checks if credential already exists in MongoDB
  - Verifies credential still exists in n8n
  - Reuses valid existing credentials or creates new ones
  - Saves credential info to MongoDB
  - Returns credential ID and creation status

- **`verifyCredentialExists()`** - Helper method
  - Validates if a credential exists in n8n by ID
  - Returns boolean indicating validity

- **`findCredentialByName()`** - Enhanced from private to public
  - Now returns full credential object instead of just ID
  - Used to find and verify credentials

### 2. Auth Controller Integration (`backend/src/controllers/auth.controller.ts`)

Modified `handleCallback()` method:
- After obtaining OAuth tokens and user info
- Calls `n8nService.createGmailCredentialAndStore()`
- If n8n credential creation fails, returns error (rollback - doesn't save OAuth tokens)
- If successful, saves both OAuth tokens and n8n credential ID
- Returns enhanced response with n8n credential information

### 3. Google Auth Service Update (`backend/src/services/googleAuth.service.ts`)

Modified `saveUserCredentials()` method:
- Added optional parameter: `n8nGmailCredentialId?: string`
- Saves credential ID to `n8nCredentials.gmailCredentialId` field in UserCredentials
- Maintains backward compatibility (parameter is optional)

### 4. N8N Credentials Model Extension (`backend/src/models/N8nCredentials.ts`)

Added static method:
- **`findByEmailAndType()`** - Query helper
  - Finds credentials by email pattern and type
  - Returns most recent active credential
  - Supports multiple credential types

## Flow Diagram (Updated with Smart Fallback)

```
User Completes Google OAuth
         ↓
Exchange Code for Tokens
         ↓
Get User Info (email)
         ↓
Try to Get/Link N8N Gmail Credential
         ↓
    ┌────┴────┐
    │ Step 1  │ Check MongoDB for existing credential
    └────┬────┘
         │ Found & Valid?
         ├──Yes──→ ✅ REUSE (Return credential ID)
         │
         ↓ No
    ┌────┴────┐
    │ Step 2  │ Search n8n for manual credential by name pattern
    └────┬────┘  (Gmail - user@example.com)
         │ Found?
         ├──Yes──→ ✅ LINK (Save to MongoDB, return credential ID)
         │
         ↓ No
    ┌────┴────┐
    │ Step 3  │ Try automatic creation via n8n API
    └────┬────┘
         │ Success?
         ├──Yes──→ ✅ CREATE (Save to MongoDB, return credential ID)
         │
         ↓ No
    ┌────┴────┐
    │ Step 4  │ Use default credential from N8N_GMAIL_CREDENTIAL_ID
    └────┬────┘
         │ Set in env?
         ├──Yes──→ ✅ USE DEFAULT (Return env credential ID)
         │
         ↓ No
    ❌ FAIL (Return error)

         ↓
Save OAuth Tokens + N8N Credential ID to MongoDB
         ↓
Return Success Response with N8N Credential Info
```

## Response Format

### Successful Authentication Response:

```json
{
  "success": true,
  "message": "Authentication successful",
  "data": {
    "email": "user@example.com",
    "scopes": ["gmail.readonly", "gmail.modify"],
    "isActive": true,
    "n8nCredentialId": "HiVCZ7G7uGjyZ6oI",
    "n8nCredentialCreated": false  // true if new, false if reused
  }
}
```

### Error Response (N8N Creation Failed):

```json
{
  "success": false,
  "message": "Failed to create credentials in n8n",
  "error": "Detailed error message"
}
```

## Credential Reuse Logic

1. **Check MongoDB**: Look for existing credential by email and type
2. **Verify in N8N**: Confirm credential still exists in n8n
3. **Decision**:
   - If valid: Reuse credential, increment usage count
   - If invalid: Mark old credential inactive, create new one

## Error Handling

- **All-or-nothing approach**: If n8n credential creation fails, OAuth tokens are not saved
- **Graceful degradation**: Old invalid credentials are marked inactive
- **Detailed logging**: All steps logged for debugging
- **User-friendly errors**: Clear error messages returned to frontend

## Database Schema Updates

### UserCredentials Collection
- Field `n8nCredentials.gmailCredentialId` now populated after OAuth
- Links OAuth tokens to n8n credential

### N8nCredentials Collection
- Stores all n8n credential metadata
- Tracks usage count and last used date
- Maintains credential validity status

## Benefits

1. **Automatic Setup**: Users don't need to manually configure n8n credentials
2. **Credential Reuse**: Prevents duplicate credentials for same email
3. **Validation**: Ensures credentials exist before use
4. **Traceability**: All credentials tracked in MongoDB
5. **Reliability**: Rollback on failure ensures data consistency

## Testing Considerations

- ✅ New user OAuth flow (creates new n8n credential)
- ✅ Existing user reconnecting (reuses existing credential if valid)
- ✅ N8N credential creation failure (should not save OAuth tokens)
- ✅ N8N service unavailable (graceful error handling)
- ✅ Invalid/deleted n8n credentials (creates new ones)

## Manual Credential Linking (Recommended for Restricted n8n APIs)

If your n8n instance restricts credential creation via API (returns 404 or schema errors), use manual credential linking:

### Setup Steps:

1. **Create Gmail credential manually in n8n UI**:
   - Go to: https://dev-n8n.dev.seliseblocks.com/home/credentials
   - Click "Add Credential"
   - Select Gmail OAuth2
   - Authorize with Gmail account
   - **IMPORTANT**: Name it exactly: `Gmail - user@example.com` (use actual user email)

2. **OAuth flow automatically links it**:
   - When user completes OAuth, backend searches for credential by name
   - If found, links it to user in MongoDB
   - No manual configuration needed!

3. **For multiple users**:
   - Create one credential per user with naming pattern: `Gmail - {email}`
   - Backend automatically discovers and links them

4. **Default credential fallback**:
   - Set `N8N_GMAIL_CREDENTIAL_ID` in `.env` for users without manual credentials
   - All users without specific credentials will use this default

## Configuration Required

Ensure these environment variables are set in `backend/.env`:

```env
# n8n Configuration
N8N_API_URL=https://dev-n8n.dev.seliseblocks.com/api/v1
N8N_API_KEY=your_api_key
N8N_HOST=https://dev-n8n.dev.seliseblocks.com
N8N_USERNAME=admin@example.com
N8N_PASSWORD="your_password_with_special_chars"

# Google OAuth Configuration
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
GOOGLE_REDIRECT_URI=http://localhost:3000/auth/google/callback
```

**Note**: Wrap passwords with special characters (like `#`) in quotes!

## Enabling Auto-Creation After Setup

Once your n8n supports credential creation or you want to test it:

```bash
# In backend/.env
N8N_AUTO_CREATE_GMAIL_CREDENTIALS=true
```

Then restart the backend. The system will:
1. Try to find existing/manual credentials first (always)
2. If not found, attempt automatic creation
3. If creation fails, fall back to default credential
4. OAuth flow continues regardless (non-blocking)

## Troubleshooting

### "Could not create credential via API"
**Solution**: This is expected if n8n restricts the API. Use manual credential linking.

### "No credential found for user"
**Solution**: 
- Create manual credential in n8n with naming pattern: `Gmail - user@example.com`
- Or set default credential: `N8N_GMAIL_CREDENTIAL_ID` in `.env`

### Workflow creation fails
**Solution**: Check that user has linked credential or default credential is set

## Future Enhancements

1. Automatic token refresh in n8n credentials
2. Bulk credential migration tool
3. Credential health check endpoint
4. Automated cleanup of unused credentials
5. Support for other OAuth providers

