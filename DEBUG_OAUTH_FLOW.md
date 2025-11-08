# 🐛 Debug: Why OAuth Isn't Saving Data

## Current Status
✅ Backend is running (port 5000)  
✅ Frontend is running (port 3000)  
✅ MongoDB is connected  
✅ Collections exist (`usercredentials`)  
❌ **Collection is EMPTY** - OAuth flow not completed

---

## 🔍 Why This Happens

The most common reasons:

### 1. **Redirect URI Mismatch** (Most Likely!)
You got the error: `Error 400: redirect_uri_mismatch`

This means Google is **blocking** the authentication because the redirect URI isn't authorized.

**Fix Required:**
1. Go to: https://console.cloud.google.com/apis/credentials
2. Click on your OAuth 2.0 Client ID
3. Scroll to "Authorized redirect URIs"
4. Click "+ ADD URI"
5. Add: `http://localhost:3000/auth/google/callback`
6. Click "SAVE"
7. **Wait 30-60 seconds** for changes to propagate

**CRITICAL:** The URI must match EXACTLY:
- ✅ `http://localhost:3000/auth/google/callback`
- ❌ `http://localhost:3000/auth/google/callback/` (trailing slash = NO)
- ❌ `https://localhost:3000/auth/google/callback` (https = NO)
- ❌ `http://localhost:3000/auth/google` (missing /callback = NO)

---

### 2. OAuth Flow Cancelled
You clicked "Cancel" instead of "Allow" on the Google consent screen.

**Fix:** Try again and click "Allow"

---

### 3. Popup Blocked
Your browser blocked the OAuth popup window.

**Fix:** Allow popups for localhost:3000

---

### 4. Network Error
The frontend couldn't reach the backend during callback.

**Fix:** Both services must be running (they are now ✅)

---

## 🧪 Step-by-Step Testing

Let me guide you through the COMPLETE flow with debugging at each step:

### Step 1: Verify Redirect URI in Google Console

**Before clicking "Connect Gmail"**, verify this first:

1. Go to: https://console.cloud.google.com/apis/credentials
2. Click on: `185335138497-tdgusj0khed1pk2i32okkptq6t9auv66.apps.googleusercontent.com`
3. Check "Authorized redirect URIs" section
4. **Must contain:** `http://localhost:3000/auth/google/callback`

**Status:** [ ] Verified

---

### Step 2: Open Browser DevTools FIRST

Before starting OAuth:
1. Open browser to: http://localhost:3000
2. Press **F12** to open DevTools
3. Go to **Console** tab
4. Keep it open!

---

### Step 3: Start OAuth Flow

1. Click "Gmail Configuration" in sidebar
2. Click "Connect Gmail" button
3. **Watch the Console tab** for any errors

**What should happen:**
- Console shows: Request to `http://localhost:5000/api/auth/google`
- New tab/popup opens with Google sign-in

**If you see an error in Console:**
- Red text = something failed
- Copy the error and share it

---

### Step 4: Google Consent Screen

If Google asks you to sign in:
1. Enter: `bijoy.ruet.cse13@gmail.com`
2. Enter your password

**Expected:**
- Google shows: "n8n demo wants to access your Google Account"
- Shows list of permissions (Gmail, email address, profile)

**If you see `redirect_uri_mismatch` error:**
→ Go back to Step 1 and add the redirect URI!

---

### Step 5: Grant Permissions

1. Review the permissions
2. **Click "Allow" or "Continue"**
3. **Do NOT click "Cancel"**

**What should happen:**
- Redirect to: `http://localhost:3000/auth/google/callback?code=4/0AanRR...`
- You'll see a loading spinner
- Then redirect back to Gmail Configuration

---

### Step 6: Check for Success

After clicking "Allow":

**In Browser:**
- Look for success toast notification (green)
- Or error toast (red)

**In Console (F12):**
- Look for: `POST http://localhost:5000/api/auth/google/callback?code=...`
- Check the response (click on it)
- Should show: `{ "success": true, ... }`

**If you see an error:**
- Copy the error message
- Share it so I can help fix it

---

### Step 7: Verify Data Saved

After successful OAuth, check MongoDB:

**Quick Test via API:**
```bash
# Open a new browser tab and go to:
http://localhost:5000/api/auth/status?email=bijoy.ruet.cse13@gmail.com

# Should return:
{
  "success": true,
  "data": {
    "email": "bijoy.ruet.cse13@gmail.com",
    "isActive": true,
    ...
  }
}

# If you see 404:
{
  "success": false,
  "message": "Credentials not found"
}
→ Data wasn't saved, check backend logs
```

---

## 🔧 Manual Testing (If OAuth Still Fails)

Let's test the callback endpoint manually to see if it can save data:

### Test 1: Check if callback endpoint exists
Open browser to: http://localhost:5000/api/auth/google/callback

**Expected:** Error about missing code parameter (this is good!)
```json
{
  "success": false,
  "message": "Authorization code not provided"
}
```

---

## 📋 Checklist Before Trying Again

Before clicking "Connect Gmail" again:

- [ ] Redirect URI added to Google Cloud Console: `http://localhost:3000/auth/google/callback`
- [ ] Clicked "SAVE" in Google Console
- [ ] Waited 30-60 seconds after saving
- [ ] Backend running (http://localhost:5000/health shows OK)
- [ ] Frontend running (http://localhost:3000 loads)
- [ ] Browser DevTools open (F12 → Console tab)
- [ ] Popups allowed for localhost:3000

---

## 🆘 Common Error Messages & Fixes

### "redirect_uri_mismatch"
**Cause:** URI not added to Google Console  
**Fix:** Add `http://localhost:3000/auth/google/callback` to Authorized redirect URIs

### "invalid_client"
**Cause:** Wrong Client ID or Client Secret  
**Fix:** Verify credentials in `.env` match Google Console

### "access_denied"
**Cause:** Clicked "Cancel" on Google consent screen  
**Fix:** Try again and click "Allow"

### Network error / Connection refused
**Cause:** Backend not running  
**Fix:** Check if backend is running on port 5000

### "No authorization code received"
**Cause:** OAuth flow interrupted  
**Fix:** Complete the full flow without closing windows

---

## 📸 Screenshot Guide

When you click "Connect Gmail", here's what you should see:

**Step 1:** Gmail Configuration page with "Connect Gmail" button  
**Step 2:** Google sign-in page (accounts.google.com)  
**Step 3:** Permission consent screen listing Gmail access  
**Step 4:** Loading spinner: "Processing authentication..."  
**Step 5:** Success message: "Gmail account connected successfully"  
**Step 6:** Data appears in MongoDB `usercredentials` collection  

---

## 🎯 Try Now

1. **First:** Verify redirect URI is added in Google Console
2. **Then:** Open http://localhost:3000 with DevTools (F12)
3. **Click:** "Connect Gmail"
4. **Watch:** Console for any errors
5. **Grant:** Permissions when asked
6. **Report:** What happens after clicking "Allow"

**Share with me:**
- Any error messages in the browser console (F12)
- Which step it fails at
- Screenshot of the error if possible

Let's get this working! 🚀

