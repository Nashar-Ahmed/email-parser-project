# N8N Gmail Credential Manual Setup Guide

## Why Manual Setup?

Your n8n instance requires specific credential schema that differs from standard formats. Automatic credential creation has been disabled to prevent error logs. Instead, you'll create Gmail credentials manually in n8n (one-time setup per user).

## Current Configuration

✅ **OAuth Flow**: Working - saves tokens to MongoDB  
✅ **Auto-creation**: Disabled via `N8N_AUTO_CREATE_GMAIL_CREDENTIALS=false`  
✅ **Fallback Credential**: `N8N_GMAIL_CREDENTIAL_ID=HiVCZ7G7uGjyZ6oI`  

## How It Works

```
User OAuth Flow
     ↓
Save OAuth Tokens to MongoDB
     ↓
Skip n8n credential creation (disabled)
     ↓
Workflow creation uses N8N_GMAIL_CREDENTIAL_ID from .env
```

## Manual Gmail Credential Setup (Per User)

### Step 1: Create Credential in n8n

1. Go to: https://dev-n8n.dev.seliseblocks.com/home/credentials

2. Click **"Add Credential"**

3. Search for **"Gmail OAuth2"** or **"Google"**

4. Select the Gmail credential type

5. Fill in the details:
   - **Name**: `Gmail - useremail@example.com`
   - **Client ID**: Get from `backend/.env` → `GOOGLE_CLIENT_ID`
   - **Client Secret**: Get from `backend/.env` → `GOOGLE_CLIENT_SECRET`

6. Click **"Connect my account"** and authorize with Gmail

7. Save the credential

8. **Copy the credential ID** from the browser URL:
   ```
   https://dev-n8n.dev.seliseblocks.com/home/credentials/ABC123def456
                                                           ↑↑↑↑↑↑↑↑↑↑↑↑
                                                       This is the ID
   ```

### Step 2: Update .env File

Add the credential ID to `backend/.env`:

```env
# For single-user setup (all users share one credential)
N8N_GMAIL_CREDENTIAL_ID=ABC123def456

# For multi-user setup (each user has their own credential)
# Update UserCredentials in MongoDB with n8nCredentials.gmailCredentialId
```

### Step 3: Restart Backend

```bash
cd backend
npm run dev
```

## Multi-User Setup (Advanced)

If you need different Gmail credentials for different users:

### Option A: Manual Database Update

For each user, update their MongoDB document:

```javascript
db.usercredentials.updateOne(
  { email: "user@example.com" },
  { $set: { "n8nCredentials.gmailCredentialId": "ABC123def456" } }
)
```

### Option B: Update via Code

Add an admin endpoint to update n8n credential IDs:

```typescript
// Add to backend/src/controllers/auth.controller.ts

async updateN8nCredential(req: Request, res: Response) {
  const { email, n8nCredentialId } = req.body;
  
  await UserCredentials.findOneAndUpdate(
    { email },
    { $set: { "n8nCredentials.gmailCredentialId": n8nCredentialId } }
  );
  
  res.json({ success: true });
}
```

## Workflow Creation

When creating workflows, the system will:

1. Check if user has `n8nCredentials.gmailCredentialId` in their MongoDB document
2. If yes, use that credential
3. If no, fall back to `N8N_GMAIL_CREDENTIAL_ID` from .env
4. If neither exists, workflow creation will fail with clear error

## Troubleshooting

### OAuth "invalid_grant" Error

**Cause**: Authorization code expired or was reused

**Solution**:
- Start fresh OAuth flow (don't reuse the same authorization code)
- Complete authorization within 1-2 minutes
- Ensure redirect URI matches exactly in Google Cloud Console
- Check: https://console.cloud.google.com/apis/credentials

### "No n8n credential found" Error

**Cause**: Neither user-specific nor fallback credential is set

**Solution**:
1. Verify `N8N_GMAIL_CREDENTIAL_ID` in `backend/.env`
2. Restart backend server
3. Or create credential manually and update MongoDB

### Credential Not Working in n8n

**Cause**: Token expired or credential was deleted

**Solution**:
1. Go to n8n credentials page
2. Re-authorize the Gmail credential
3. Test in a workflow
4. If still failing, create a new credential and update ID

## Environment Variables Reference

```env
# Required
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
GOOGLE_REDIRECT_URI=http://localhost:3000/auth/google/callback

# n8n Configuration
N8N_HOST=https://dev-n8n.dev.seliseblocks.com
N8N_API_KEY=your_api_key
N8N_USERNAME=admin@example.com
N8N_PASSWORD="your_password"

# Gmail Credential (Manual Setup)
N8N_GMAIL_CREDENTIAL_ID=ABC123def456

# Disable Auto-Creation (Recommended)
N8N_AUTO_CREATE_GMAIL_CREDENTIALS=false
```

## Future: Re-enable Auto-Creation

If you upgrade n8n or want to try auto-creation again:

1. Set in `.env`:
   ```env
   N8N_AUTO_CREATE_GMAIL_CREDENTIALS=true
   ```

2. Restart backend

3. Try OAuth flow - check logs for success

4. If still failing, check n8n version compatibility


