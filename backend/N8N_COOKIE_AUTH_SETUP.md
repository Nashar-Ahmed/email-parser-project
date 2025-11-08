# 🍪 N8N Cookie-Based Authentication Setup

## Overview

This implementation adds **cookie-based authentication** as an alternative to API key authentication for activating n8n workflows. This is particularly useful when the API key method encounters limitations or errors.

## How It Works

The system now tries **two methods** for workflow activation:

1. **Cookie-Based (Primary)** 🍪
   - Logs in to n8n using username/password
   - Stores session cookie
   - Uses `/rest/workflows` endpoints (web API)
   - Uses PATCH method (supported by web UI)

2. **API Key (Fallback)** 🔑
   - Uses X-N8N-API-KEY header
   - Uses `/api/v1/workflows` endpoints
   - Falls back to this if cookie method fails

## Setup Instructions

### Step 1: Add Credentials to `.env` File

Add these environment variables to your `backend/.env` file:

```bash
# n8n Authentication - Choose one or both methods

# Method 1: Cookie-based authentication (Recommended)
N8N_USERNAME=your.email@example.com
N8N_PASSWORD=your_password_here

# Method 2: API Key authentication (Fallback)
N8N_API_KEY=your_api_key_here

# n8n Host URL
N8N_HOST=https://dev-n8n.dev.seliseblocks.com
```

### Step 2: Provide Your Credentials

**Option A: Use your actual n8n login credentials**
```bash
N8N_USERNAME=nashar.ahmed@selisegroup.com
N8N_PASSWORD=YourN8nPassword123
```

**Option B: Create a dedicated service account** (Recommended for production)
1. Create a new user in n8n specifically for automation
2. Give it appropriate permissions
3. Use those credentials in the `.env` file

### Step 3: Restart Backend

```bash
cd backend
npm run dev
```

## How It Works Internally

### Login Flow:
```
1. Backend starts → Reads N8N_USERNAME and N8N_PASSWORD
2. When activation needed → Calls ensureSession()
3. If no cookie → Login to n8n
4. POST /rest/login with {email, password}
5. Receive and store session cookie
6. Cookie valid for session duration
```

### Activation Flow:
```
1. User clicks "Start Automation"
2. Workflow created
3. Try Cookie Method:
   └─ Login with credentials (if not logged in)
   └─ GET /rest/workflows/{id}
   └─ PATCH /rest/workflows/{id} with {versionId, active: true}
   └─ Success? ✅ Done!
   
4. If Cookie Method fails:
   └─ Try API Key Method:
      └─ GET /api/v1/workflows/{id}
      └─ PUT /api/v1/workflows/{id} with full workflow + active: true
      └─ Success? ✅ Done!

5. If both fail:
   └─ Show manual activation message
```

## Security Notes

### ⚠️ Important Security Considerations:

1. **Never commit `.env` file to git**
   - Already in `.gitignore`
   - Contains sensitive credentials

2. **Use environment-specific credentials**
   - Development: Use test/dev account
   - Production: Use dedicated service account

3. **Rotate passwords regularly**
   - Cookie sessions expire
   - Backend will automatically re-login when needed

4. **Minimum required permissions**
   - User only needs: Create, Read, Update workflows
   - Not required: Delete, Admin access

## Testing

### Test Cookie Authentication:

1. Add credentials to `.env`:
```bash
N8N_USERNAME=your.email@example.com
N8N_PASSWORD=your_password_here
N8N_HOST=https://dev-n8n.dev.seliseblocks.com
```

2. Restart backend:
```bash
cd backend
npm run dev
```

3. Click "Start Automation" in frontend

4. Check backend logs:
```
🔐 Logging in to n8n with credentials...
✅ Logged in successfully, session cookie stored
🍪 Attempting cookie-based activation...
Workflow versionId: abc-123-def
✅ Workflow activated successfully via cookie authentication
```

### Expected Log Output:

**Success (Cookie Method):**
```
Activating workflow...
Workflow ID: kyp0EAJu4zRRJSh5
🍪 Attempting cookie-based activation...
🔐 Logging in to n8n with credentials...
✅ Logged in successfully, session cookie stored
Workflow versionId: 9ceb44c1-a39f-4d11-83b9-3629a2b934a3
✅ Workflow activated successfully via cookie authentication
```

**Success (API Key Fallback):**
```
Activating workflow...
🍪 Attempting cookie-based activation...
Cookie-based activation failed, trying API key method...
Fetching workflow details via API...
Using versionId: 9ceb44c1-a39f-4d11-83b9-3629a2b934a3
✅ Workflow activated successfully via API key
```

**Failure (Both Methods):**
```
❌ Error activating workflow
Response status: 405
⚠️  Workflow created but could not be auto-activated.
Please activate it manually in n8n UI
```

## Troubleshooting

### Issue: "Login failed"
**Solution:** 
- Check N8N_USERNAME and N8N_PASSWORD are correct
- Try logging in manually at `https://dev-n8n.dev.seliseblocks.com`
- Check for typos in credentials

### Issue: "Could not establish authenticated session"
**Solution:**
- Ensure N8N_USERNAME and N8N_PASSWORD are set in `.env`
- Check n8n is accessible from backend server
- Verify network connectivity

### Issue: "PATCH method not allowed"
**Solution:**
- Cookie method should handle this
- Ensure using `/rest/workflows` endpoints (not `/api/v1/workflows`)
- Check if user has sufficient permissions

### Issue: "Cookie expired"
**Solution:**
- Backend automatically re-logs in when cookie expires
- No manual action needed
- Check logs for re-login attempts

## API Endpoints Reference

### Cookie-Based (Web UI API):
```
POST   /rest/login                    - Login with username/password
GET    /rest/workflows/{id}           - Get workflow
PATCH  /rest/workflows/{id}           - Update workflow (including activation)
```

### API Key-Based (REST API):
```
GET    /api/v1/workflows/{id}         - Get workflow
PUT    /api/v1/workflows/{id}         - Update workflow
```

## Environment Variables Reference

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `N8N_USERNAME` | Recommended | n8n login email | `user@example.com` |
| `N8N_PASSWORD` | Recommended | n8n login password | `SecurePassword123` |
| `N8N_API_KEY` | Optional | n8n API key (fallback) | `n8n_api_xxx` |
| `N8N_HOST` | Required | n8n instance URL | `https://dev-n8n.dev.seliseblocks.com` |

## Benefits of Cookie Authentication

✅ **More Reliable**: Uses same endpoints as web UI  
✅ **PATCH Support**: Web API supports PATCH method  
✅ **Consistent**: Matches user's browser experience  
✅ **Automatic Fallback**: Falls back to API key if cookie fails  
✅ **Session Management**: Auto re-login when session expires  

## Migration from API Key Only

If you were previously using only API keys:

1. Keep your `N8N_API_KEY` in `.env` (for fallback)
2. Add `N8N_USERNAME` and `N8N_PASSWORD`
3. Restart backend
4. Cookie method will be tried first, API key will be fallback

No code changes needed - it's automatic!

## Support

If activation still fails after setup:
1. Check backend logs for detailed error messages
2. Verify credentials work by logging in manually
3. Ensure user has workflow creation/modification permissions
4. Check network connectivity to n8n instance


