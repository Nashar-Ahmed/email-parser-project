# 🧪 Complete OAuth Testing Guide

## ✅ Pre-Flight Checklist

Before testing, make sure:

### 1. Backend is Running
```bash
# Should be running on http://localhost:5000
# Check health:
curl http://localhost:5000/health
```

### 2. Frontend is Running
```bash
# Should be running on http://localhost:3000
# If not, start it:
npm run dev
```

### 3. Redirect URI Added to Google Cloud Console
Go to: https://console.cloud.google.com/apis/credentials

**Required Redirect URI:**
```
http://localhost:3000/auth/google/callback
```

**Status:** [ ] Added and Saved

---

## 🚀 Step-by-Step Testing

### Step 1: Start the OAuth Flow

1. Open your browser to: `http://localhost:3000`
2. Navigate to **Gmail Configuration** page
3. Click the **"Connect Gmail"** button
4. A popup or new tab should open with the Google sign-in page

**✅ Expected:** Google OAuth consent screen appears  
**❌ If you see `redirect_uri_mismatch`:** Go back and add the redirect URI to Google Cloud Console

---

### Step 2: Approve Permissions

1. Sign in with your Google account (bijoy.ruet.cse13@gmail.com)
2. Review the requested permissions:
   - Read your email messages and settings
   - Modify your email
   - See your email address
   - See your personal info
3. Click **"Allow"** or **"Continue"**

**✅ Expected:** Google redirects to `http://localhost:3000/auth/google/callback?code=...`  
**❌ If blocked:** Check if the redirect URI exactly matches in Google Console

---

### Step 3: Processing Authentication

After clicking "Allow", you should see:
- A loading spinner with "Processing authentication..."
- The page should automatically redirect back to Gmail Configuration
- You should see a success message

**✅ Expected:** Success toast notification appears  
**❌ If error:** Open browser DevTools (F12) and check the Console tab for errors

---

### Step 4: Verify Data in MongoDB

Now check if the data was saved:

#### Option A: MongoDB Atlas UI
1. Go to https://cloud.mongodb.com/
2. Click on your cluster: **Cluster0**
3. Click **"Browse Collections"**
4. Select database: **`email-parser`**
5. Select collection: **`usercredentials`**
6. You should see a document like:
```json
{
  "_id": "...",
  "email": "bijoy.ruet.cse13@gmail.com",
  "accessToken": "ya29.a0Ad52N38...",
  "refreshToken": "1//0gJ4h7n8...",
  "tokenExpiry": "2025-11-05T11:30:00.000Z",
  "scopes": [
    "https://www.googleapis.com/auth/gmail.readonly",
    "https://www.googleapis.com/auth/gmail.modify",
    "https://www.googleapis.com/auth/userinfo.email",
    "https://www.googleapis.com/auth/userinfo.profile"
  ],
  "isActive": true,
  "createdAt": "2025-11-05T10:30:00.000Z",
  "updatedAt": "2025-11-05T10:30:00.000Z"
}
```

#### Option B: Backend API
Test via terminal or browser:
```bash
# Check if credentials exist
curl "http://localhost:5000/api/auth/status?email=bijoy.ruet.cse13@gmail.com"
```

**✅ Expected Response:**
```json
{
  "success": true,
  "data": {
    "email": "bijoy.ruet.cse13@gmail.com",
    "isActive": true,
    "hasRefreshToken": true,
    "createdAt": "2025-11-05T10:30:00.000Z",
    "updatedAt": "2025-11-05T10:30:00.000Z"
  }
}
```

**❌ If 404 Not Found:**
```json
{
  "success": false,
  "message": "Credentials not found"
}
```
This means the data wasn't saved - check backend logs for errors.

---

## 🐛 Troubleshooting

### Issue 1: "redirect_uri_mismatch"
**Cause:** Redirect URI not added to Google Cloud Console  
**Fix:** Add `http://localhost:3000/auth/google/callback` to Authorized redirect URIs

### Issue 2: Popup Blocked
**Cause:** Browser is blocking the popup window  
**Fix:** Allow popups for localhost:3000 in your browser settings

### Issue 3: "No authorization code received"
**Cause:** OAuth flow was cancelled or failed  
**Fix:** Try again and make sure to click "Allow" on the Google consent screen

### Issue 4: Network Error / Connection Refused
**Cause:** Backend not running  
**Fix:** Start backend with `npm run dev` in the `backend/` directory

### Issue 5: Data Not Saved to MongoDB
**Cause:** MongoDB connection error or credentials issue  
**Fix:** Check backend console logs for MongoDB errors

---

## 🔍 Debug: Check Backend Logs

When testing, watch the backend console for these log messages:

**✅ Good signs:**
```
🔐 Initializing GoogleAuthService with: { hasClientId: true, ... }
✅ OAuth2 client created successfully
MongoDB: Connected ✅
```

**❌ Bad signs:**
```
❌ Missing Google OAuth credentials
MongoDB Connection Failed
Error saving credentials: ...
```

---

## 📊 Monitoring the Flow

### Frontend (Browser Console - F12)
Look for:
- XHR/Fetch requests to `http://localhost:5000/api/auth/google`
- Callback page receiving the `code` parameter
- POST to `http://localhost:5000/api/auth/google/callback`

### Backend (Terminal/PowerShell)
Look for:
- Incoming requests to `/api/auth/google`
- Incoming requests to `/api/auth/google/callback?code=...`
- Success message: "Authentication successful"

---

## ✨ Success Indicators

You'll know it worked when you see:

1. ✅ Success toast in the frontend
2. ✅ New entry in MongoDB `usercredentials` collection
3. ✅ API returns credentials when querying `/api/auth/status`
4. ✅ Gmail Configuration page shows connected account

---

## 📞 Next Steps After Success

Once you see data in MongoDB:

1. **Run Automation** - Click the "Run Automation" button to start the n8n workflow
2. **Add AI Prompts** - Configure what the AI should do with your emails
3. **View Processed Emails** - Check the "Processed Emails" page for results

---

## 🆘 Still Not Working?

If you're still not seeing data after following all steps:

1. Share the **browser console logs** (F12 → Console tab)
2. Share the **backend console logs** 
3. Confirm the redirect URI in Google Cloud Console exactly matches: `http://localhost:3000/auth/google/callback`
4. Try the OAuth flow again and note at which step it fails


