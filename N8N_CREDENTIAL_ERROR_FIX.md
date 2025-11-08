# 🔧 Fixing n8n Credential Creation Error

## ❌ The Error You're Seeing

```
Failed to create n8n workflow: 
Failed to create Gmail credentials: 
Request failed with status code 400
```

This means n8n is rejecting the credential creation request with a 400 Bad Request error.

---

## ✅ What I've Done

### 1. **Enhanced Error Logging**
Added detailed logging to show:
- Exact request being sent to n8n
- Response from n8n with error details
- n8n API URL being called
- Credential data format

### 2. **Added Scope to OAuth Token**
Updated Gmail credential creation to include scope:
```typescript
oauthTokenData: {
  access_token: config.accessToken,
  refresh_token: config.refreshToken,
  scope: 'https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/gmail.modify',
  token_type: 'Bearer',
  expiry_date: Date.now() + 3600 * 1000,
}
```

### 3. **Increased Timeout**
```typescript
timeout: 30000 // 30 seconds for n8n API calls
```

---

## 🔍 How to Debug

### Step 1: Start Backend Manually

Open PowerShell and run:
```powershell
cd "D:\Email Parser Project\email-parser\backend"
npm run dev
```

**Watch for these logs:**
```
✓ N8N_API_KEY is configured
✓ n8n Host: https://dev-n8n.dev.seliseblocks.com
✓ n8n API Base: https://dev-n8n.dev.seliseblocks.com/api/v1
```

### Step 2: Try Start Automation

1. Open: http://localhost:3000/gmail-config
2. Select Gmail account
3. Select AI prompt
4. Click "Start Automation"

### Step 3: Check Backend Logs

You'll see detailed output like:
```
Creating Gmail credentials in n8n for: bijoy.ruet.cse13@gmail.com
n8n API URL: https://dev-n8n.dev.seliseblocks.com/api/v1/credentials

❌ Error creating Gmail credentials:
Status: 400
Response data: {
  "message": "[DETAILED ERROR FROM N8N]",
  ...
}
Request data: {
  "name": "Gmail - bijoy.ruet.cse13@gmail.com - 1234567890",
  "type": "gmailOAuth2",
  "data": { ... }
}
```

---

## 🎯 Possible Causes & Solutions

### Cause 1: Invalid n8n API Key

**Check:**
```bash
# In backend/.env
N8N_API_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Solution:**
1. Go to your n8n instance: https://dev-n8n.dev.seliseblocks.com
2. Go to Settings → API
3. Generate a new API key if needed
4. Update `backend/.env` file
5. Restart backend

### Cause 2: Wrong Credential Type Name

**Current:** `gmailOAuth2`

**Possible alternatives:**
- `google`
- `googleOAuth2`
- `gmail`

**Solution:**
Check n8n documentation or UI for the correct credential type name.

### Cause 3: Incorrect Data Structure

n8n might expect a different structure. 

**Check n8n UI:**
1. Go to https://dev-n8n.dev.seliseblocks.com/credentials
2. Click "Create New Credential"
3. Select "Gmail OAuth2"
4. Look at the fields it expects

**Common structures:**
```typescript
// Option A: Direct token fields
{
  name: "Gmail - email",
  type: "gmailOAuth2",
  data: {
    access_token: "...",
    refresh_token: "...",
    ...
  }
}

// Option B: Nested oauthTokenData
{
  name: "Gmail - email",
  type: "gmailOAuth2",
  data: {
    oauthTokenData: {
      access_token: "...",
      refresh_token: "...",
      ...
    }
  }
}
```

### Cause 4: Missing Required Fields

**Check if n8n needs:**
- `clientId` and `clientSecret` at top level
- `authUrl` and `tokenUrl`
- Different field names

### Cause 5: n8n API Version Mismatch

**Current:** `/api/v1/credentials`

**Try:** Check if n8n uses a different API version

---

## 🛠️ Manual Testing

### Test n8n API Directly

```powershell
# Test API connectivity
curl https://dev-n8n.dev.seliseblocks.com/api/v1/workflows `
  -H "X-N8N-API-KEY: YOUR_API_KEY" `
  -H "Content-Type: application/json"

# If this works, n8n API is accessible

# Try creating a credential manually
curl -X POST https://dev-n8n.dev.seliseblocks.com/api/v1/credentials `
  -H "X-N8N-API-KEY: YOUR_API_KEY" `
  -H "Content-Type: application/json" `
  -d '{
    "name": "Test Gmail",
    "type": "gmailOAuth2",
    "data": {
      "clientId": "your-client-id",
      "clientSecret": "your-client-secret",
      "oauthTokenData": {
        "access_token": "test-token",
        "refresh_token": "test-refresh",
        "token_type": "Bearer",
        "expiry_date": 1234567890
      }
    }
  }'
```

---

## 🔄 Alternative Approach: Manual Credential Creation

If API creation continues to fail, you can:

### 1. Create Credentials Manually in n8n UI

1. Go to: https://dev-n8n.dev.seliseblocks.com/credentials
2. Click "Create New Credential"
3. Select "Gmail OAuth2"
4. Fill in:
   - Client ID: (from your Google Console)
   - Client Secret: (from your Google Console)
   - Click "Connect" to authorize
5. Save the credential

### 2. Get the Credential ID

After saving, the URL will show:
```
https://dev-n8n.dev.seliseblocks.com/credentials/[CREDENTIAL_ID]
```

### 3. Use Hardcoded Credential ID

Update `backend/src/services/n8n.service.ts`:

```typescript
private async createGmailCredentials(config: WorkflowConfig): Promise<string> {
  // TEMPORARY: Use manually created credential
  return 'YOUR_MANUAL_CREDENTIAL_ID';
  
  // Original code commented out
  // try {
  //   const credentialsData = { ... };
  //   ...
  // }
}
```

This bypasses the credential creation and uses your manually created one.

---

## 📝 What to Look For in Logs

When you run the backend and try "Start Automation", you should see:

### Success Logs:
```
Creating Gmail credentials in n8n for: email@gmail.com
n8n API URL: https://dev-n8n.dev.seliseblocks.com/api/v1/credentials
Gmail credentials created successfully: abc-123-def-456
Creating MongoDB credentials in n8n...
MongoDB credentials created successfully: xyz-789-uvw-012
```

### Error Logs:
```
❌ Error creating Gmail credentials:
Status: 400
Response data: {
  "message": "Invalid credential data",
  "details": "..."
}
Request data: {
  "name": "Gmail - email",
  "type": "gmailOAuth2",
  "data": { ... }
}
```

**The "Response data" will tell you exactly what n8n doesn't like!**

---

## 🚀 Next Steps

1. **Start the backend manually** in PowerShell:
   ```powershell
   cd "D:\Email Parser Project\email-parser\backend"
   npm run dev
   ```

2. **Try "Start Automation"** from the UI

3. **Check the console output** for detailed error logs

4. **Share the error message** from n8n's response data

5. Based on the specific error, we can:
   - Fix the credential format
   - Update the API call
   - Or use manual credential creation as a workaround

---

## 📞 Troubleshooting Checklist

- [ ] Backend is running
- [ ] N8N_API_KEY is set in `.env`
- [ ] n8n host URL is correct
- [ ] Can access n8n UI at https://dev-n8n.dev.seliseblocks.com
- [ ] API key has permissions to create credentials
- [ ] Checked backend console for detailed error
- [ ] Tried creating credential manually in n8n UI
- [ ] Verified credential type name is correct

---

**Once we see the exact error from n8n, we can fix it precisely!** 🎯







