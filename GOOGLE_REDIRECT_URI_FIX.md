# Fix: redirect_uri_mismatch Error

## The Problem
Google OAuth is rejecting the authentication request because the redirect URI isn't authorized in your Google Cloud Console.

## ✅ Solution: Add Redirect URI to Google Cloud Console

### Step 1: Go to Google Cloud Console
1. Visit: https://console.cloud.google.com/apis/credentials
2. Make sure you're in the correct project ("n8n demo" or whatever your project is called)

### Step 2: Edit Your OAuth 2.0 Client ID
1. Find your OAuth 2.0 Client ID: `185335138497-tdgusj0khed1pk2i32okkptq6t9auv66.apps.googleusercontent.com`
2. Click on it to edit

### Step 3: Add Authorized Redirect URIs
In the "Authorized redirect URIs" section, add **BOTH** of these URIs:

```
http://localhost:3000/auth/google/callback
http://localhost:5000/api/auth/google/callback
```

**Important Notes:**
- Must be EXACT match (no trailing slashes, correct protocol)
- `http://` (not `https://`) for localhost
- Port numbers must match
- No wildcards allowed

### Step 4: Save Changes
Click "SAVE" at the bottom of the page.

### Step 5: Wait (Optional)
Sometimes changes take a few minutes to propagate, but usually it's instant.

---

## 🎯 Quick Checklist

- [ ] Redirect URI added: `http://localhost:3000/auth/google/callback`
- [ ] Redirect URI added: `http://localhost:5000/api/auth/google/callback`
- [ ] Clicked "SAVE" button
- [ ] No typos in the URIs (exact match required)

---

## 📸 What It Should Look Like

In Google Cloud Console, you should see:

**Application type:** Web application

**Authorized JavaScript origins:**
- `http://localhost:3000`
- `http://localhost:5000`

**Authorized redirect URIs:**
- `http://localhost:3000/auth/google/callback`
- `http://localhost:5000/api/auth/google/callback`

---

## After Adding the URI

1. Try the "Connect Gmail" button again
2. You should now see the Google consent screen
3. After approving, you'll be redirected back to your app

---

## Still Getting Errors?

If you still see the redirect_uri_mismatch error:

1. **Double-check the URI** - Even a single character difference will cause it to fail
2. **Clear browser cache** - Sometimes old OAuth errors get cached
3. **Wait 2-3 minutes** - Google's changes can take a moment to propagate
4. **Verify you're editing the correct OAuth client** - Make sure the Client ID matches

---

## Need Help?

The redirect URI in your `.env` file is:
```
GOOGLE_REDIRECT_URI=http://localhost:3000/auth/google/callback
```

This MUST exactly match one of the URIs you add to Google Cloud Console.

