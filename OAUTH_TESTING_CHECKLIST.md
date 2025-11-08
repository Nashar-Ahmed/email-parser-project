# OAuth Testing Checklist

## Before Each Test

1. Close all browser tabs with your app
2. Clear browser cache OR use Incognito/Private mode
3. Ensure both backend and frontend are running

## Correct Testing Flow

1. Navigate to http://localhost:3000
2. Click "Connect Gmail" 
3. Complete Google OAuth consent
4. Wait for automatic redirect (DO NOT refresh the page)
5. Verify success message appears

## Common Mistakes That Cause `invalid_grant`

- ❌ Refreshing the callback page (reuses the code)
- ❌ Opening the callback URL from browser history
- ❌ Testing with old authorization codes
- ❌ Having multiple tabs processing the same code
- ❌ Not waiting for the backend to finish processing
- ❌ Clicking "Connect Gmail" multiple times quickly

## If You See `invalid_grant`

This means the authorization code was already used or expired. To fix:

1. **DO NOT** retry with the same URL
2. **DO NOT** refresh the browser
3. Start completely fresh:
   - Close all tabs
   - Clear browser cache (or use Incognito)
   - Begin new OAuth flow from "Connect Gmail" button

## Expected Behavior (Success)

### Frontend Logs (Browser Console)
```
🔐 Processing OAuth code: 4/0Ab32j90...
✅ OAuth code marked as processed
Processing authentication...
```

### Backend Logs (Terminal)
```
🔐 Processing OAuth code: 4/0Ab32j90...
✅ OAuth code marked as processed: 4/0Ab32j90...
🔐 Attempting to create n8n Gmail credential for user@gmail.com...
✅ Logged in successfully, session cookie stored
📝 Step 1: Creating credential structure...
✅ Step 1 Complete: Credential created with ID: XYZ123
📝 Step 2: Updating credential with OAuth tokens...
✅ Step 2 Complete: OAuth tokens added to credential
🎉 Gmail credential created successfully via REST API!
💾 Saving credential info to MongoDB...
✅ Credential info saved to MongoDB
✅ N8n credential created: XYZ123
```

### Frontend UI
- Success message appears
- Page redirects back to Gmail Config
- User sees connected account

## Expected Behavior (Duplicate Code)

### Frontend Logs
```
⚠️  This authorization code was already processed
```

### Backend Logs
```
⚠️  Duplicate OAuth code detected: 4/0Ab32j90...
```

### Frontend UI
- Error message: "This authorization was already processed. Please start a new connection."

## Expected Behavior (Expired Code)

### Backend Logs
```
🔐 Processing OAuth code: 4/0Ab32j90...
❌ Invalid authorization code - already used or expired
```

### Frontend UI
- Error message: "Authorization code expired or already used. Please try connecting again."

## Verification Steps

After successful OAuth:

### 1. Check MongoDB
```bash
# Connect to MongoDB Atlas or local instance
# Check the usercredentials collection
```

You should see:
- `email`: The user's Gmail address
- `accessToken`: Encrypted access token
- `refreshToken`: Encrypted refresh token
- `n8nCredentials.gmailCredentialId`: The n8n credential ID
- `isActive`: true

### 2. Check n8n UI
1. Go to: https://dev-n8n.dev.seliseblocks.com/home/credentials
2. Find credential named: `Gmail - user@email.com`
3. Status should show as "Connected" or have a green indicator

### 3. Test Workflow Creation
1. Try creating a Gmail workflow
2. Should automatically use the created credential
3. No manual credential setup required

## Troubleshooting

### Problem: "No session cookie" error during n8n credential creation

**Solution:**
- Check that `N8N_USERNAME` and `N8N_PASSWORD` are set in `backend/.env`
- Wrap password in quotes if it contains special characters: `N8N_PASSWORD="yourPass#123"`
- Restart backend after changing `.env`

### Problem: Credential created but not connected

**Solution:**
- This happens when the OAuth tokens couldn't be added to the credential
- Check n8n UI and manually connect the credential
- Or delete the credential and try OAuth again with a fresh authorization

### Problem: Multiple credentials with same name

**Solution:**
- The system tries to reuse existing credentials by name
- If you see duplicates, manually delete old ones from n8n UI
- Future OAuth flows will link to the remaining credential

## Testing Environment Setup

### Required Environment Variables

`backend/.env`:
```env
# Google OAuth
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REDIRECT_URI=http://localhost:3000/auth/google/callback

# n8n Configuration
N8N_API_URL=https://dev-n8n.dev.seliseblocks.com
N8N_USERNAME=your-n8n-email@example.com
N8N_PASSWORD="your-password-with-special-chars"
N8N_AUTO_CREATE_GMAIL_CREDENTIALS=true

# MongoDB
MONGO_URI=your-mongodb-connection-string
```

### Start Services

**Backend:**
```bash
cd backend
npm run dev
```

**Frontend:**
```bash
npm run dev
```

## Test Cases

### Test Case 1: Fresh OAuth Flow (Happy Path)
1. ✅ Use Incognito mode
2. ✅ Click "Connect Gmail"
3. ✅ Complete Google consent
4. ✅ See success message
5. ✅ Verify credential in n8n
6. ✅ Verify data in MongoDB

### Test Case 2: Duplicate Request Prevention
1. ✅ Complete OAuth successfully
2. ✅ Try to process the same authorization code again (refresh page)
3. ✅ Should see "already processed" error
4. ✅ Should NOT create duplicate credential

### Test Case 3: Expired Authorization Code
1. ✅ Start OAuth flow
2. ✅ Wait 15+ minutes before completing
3. ✅ Should see "expired" error
4. ✅ User can start fresh OAuth flow

### Test Case 4: Reconnect Existing Account
1. ✅ User already has connected Gmail
2. ✅ User clicks "Connect Gmail" again
3. ✅ System reuses existing n8n credential
4. ✅ Updates tokens in MongoDB
5. ✅ Shows "reused" in logs

## Success Criteria

✅ **No `invalid_grant` errors** with fresh authorization codes  
✅ **Duplicate codes are blocked** at both frontend and backend  
✅ **Clear error messages** guide users when issues occur  
✅ **Credentials created automatically** in n8n  
✅ **Data saved correctly** in MongoDB  
✅ **Existing credentials reused** when reconnecting  

## Support

If you encounter issues not covered here:
1. Check browser console logs (F12)
2. Check backend terminal logs
3. Verify environment variables are set correctly
4. Try with a completely fresh authorization (Incognito mode)
5. Check Google Cloud Console for redirect URI configuration


