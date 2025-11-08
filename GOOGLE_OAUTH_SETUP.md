# Google OAuth2.0 Integration Setup Guide

This document provides step-by-step instructions for setting up the Google OAuth2.0 integration for Gmail automation.

## Overview

The application uses Google OAuth2.0 to authenticate users and obtain permissions to access their Gmail accounts. The authentication flow works as follows:

1. User clicks "Connect Gmail" button in the frontend
2. A popup window opens with Google's OAuth consent screen
3. User grants permissions to the application
4. Google redirects back to our callback URL with an authorization code
5. Backend exchanges the code for access and refresh tokens
6. Tokens are stored in MongoDB for future use

## Prerequisites

- Google Cloud Console account
- MongoDB Atlas account (already configured)
- Node.js and npm installed
- Frontend running on `http://localhost:3000`
- Backend running on `http://localhost:5000`

## Step 1: Google Cloud Console Configuration

### 1.1 Enable Gmail API

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project or create a new one
3. Navigate to "APIs & Services" > "Library"
4. Search for "Gmail API" and enable it
5. Search for "Google+ API" and enable it (for user profile info)

### 1.2 Configure OAuth Consent Screen

1. Navigate to "APIs & Services" > "OAuth consent screen"
2. Choose "External" user type (or "Internal" if using Google Workspace)
3. Fill in the required information:
   - App name: `Email Parser - Gmail Automation`
   - User support email: Your email
   - Developer contact information: Your email
4. Click "Save and Continue"
5. Add the following scopes:
   - `https://www.googleapis.com/auth/gmail.readonly`
   - `https://www.googleapis.com/auth/gmail.modify`
   - `https://www.googleapis.com/auth/userinfo.email`
   - `https://www.googleapis.com/auth/userinfo.profile`
6. Click "Save and Continue"
7. Add test users (your email addresses that will use the app during development)
8. Click "Save and Continue"

### 1.3 Create OAuth 2.0 Credentials

1. Navigate to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "OAuth client ID"
3. Application type: "Web application"
4. Name: `Gmail Automation Web Client`
5. Authorized JavaScript origins:
   - `http://localhost:3000`
   - `http://localhost:5000` (if needed)
6. Authorized redirect URIs:
   - `http://localhost:3000/auth/google/callback`
7. Click "Create"
8. Save your Client ID and Client Secret

**Current Configuration:**
- Client ID: `185335138497-tdgusj0khed1pk2i32okkptq6t9auv66.apps.googleusercontent.com`
- Client Secret: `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`

## Step 2: Backend Setup

### 2.1 Install Dependencies

```bash
cd backend
npm install
```

### 2.2 Configure Environment Variables

Run the setup script to create the `.env` file:

```bash
node setup-env.js
```

Or manually create `backend/.env` with the following content:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb+srv://n8n_connection:KRfESdSxujtTrZsL@cluster0.4rtimue.mongodb.net/email-parser?retryWrites=true&w=majority&appName=Cluster0

# Google OAuth2.0 Configuration
GOOGLE_CLIENT_ID=185335138497-tdgusj0khed1pk2i32okkptq6t9auv66.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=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
GOOGLE_REDIRECT_URI=http://localhost:3000/auth/google/callback

# n8n Configuration
N8N_API_URL=http://localhost:5678/api/v1
N8N_API_KEY=your_n8n_api_key_here
N8N_HOST=http://localhost:5678

# Frontend URL
FRONTEND_URL=http://localhost:3000
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001

# JWT Secret
JWT_SECRET=your_jwt_secret_here_change_in_production
```

### 2.3 Start the Backend Server

```bash
npm run dev
```

The server should start on `http://localhost:5000`

## Step 3: Frontend Setup

The frontend is already configured! Just make sure it's running:

```bash
cd ..  # Back to root directory
npm start
```

The frontend should start on `http://localhost:3000`

## Step 4: Test the Integration

### 4.1 Access Gmail Configuration Page

1. Navigate to `http://localhost:3000/gmail-config`
2. You should see the "Connect Gmail" button
3. Click the button

### 4.2 Complete OAuth Flow

1. A popup window will open with Google's sign-in page
2. Sign in with your Google account
3. Review the permissions requested
4. Click "Allow" to grant permissions
5. The popup will close automatically
6. You should see a success message in the main window

### 4.3 Verify in Database

The credentials should now be stored in MongoDB. You can verify by:

1. Logging into MongoDB Atlas
2. Navigate to your `email-parser` database
3. Check the `usercredentials` collection
4. You should see a document with your email and tokens

## Step 5: Using the Stored Credentials

### 5.1 Check Credentials Status

```bash
curl http://localhost:5000/api/auth/status?email=your-email@gmail.com
```

### 5.2 Refresh Token

The backend automatically refreshes expired tokens. To manually trigger a refresh:

```bash
curl -X POST http://localhost:5000/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{"email": "your-email@gmail.com"}'
```

### 5.3 Revoke Credentials

To revoke access:

```bash
curl -X POST http://localhost:5000/api/auth/revoke \
  -H "Content-Type: application/json" \
  -d '{"email": "your-email@gmail.com"}'
```

## MongoDB Schema

### UserCredentials Collection

```typescript
{
  email: String,           // User's Gmail address
  accessToken: String,     // OAuth2 access token (encrypted)
  refreshToken: String,    // OAuth2 refresh token (encrypted)
  tokenExpiry: Date,       // When the access token expires
  scopes: [String],        // Granted OAuth scopes
  isActive: Boolean,       // Whether credentials are active
  workflowId: String,      // Associated n8n workflow ID (if any)
  createdAt: Date,         // When credentials were first created
  updatedAt: Date          // Last update timestamp
}
```

## Troubleshooting

### Issue: "Error 400: redirect_uri_mismatch"

**Solution:** Make sure the redirect URI in Google Cloud Console exactly matches:
```
http://localhost:3000/auth/google/callback
```

### Issue: "Access blocked: This app's request is invalid"

**Solution:** 
1. Check that Gmail API and Google+ API are enabled
2. Verify OAuth consent screen is properly configured
3. Ensure your email is added as a test user

### Issue: "No refresh token received"

**Solution:** 
1. Revoke the app's access in your Google account settings
2. Try the OAuth flow again
3. Make sure `prompt: 'consent'` is set in the OAuth URL generation

### Issue: CORS errors

**Solution:**
1. Verify frontend URL in backend CORS configuration
2. Check that `ALLOWED_ORIGINS` in `.env` includes your frontend URL
3. Ensure credentials: true is set in CORS options

### Issue: Popup blocked

**Solution:**
1. Allow popups for `localhost:3000` in your browser
2. Try clicking the button again

## Security Best Practices

1. **Never commit `.env` files** - They contain sensitive credentials
2. **Use HTTPS in production** - OAuth should always use secure connections
3. **Rotate secrets regularly** - Change `JWT_SECRET` and regenerate OAuth credentials periodically
4. **Implement token encryption** - Consider encrypting tokens at rest in MongoDB
5. **Set token expiration** - Regularly refresh access tokens
6. **Monitor usage** - Track OAuth requests in Google Cloud Console

## Next Steps

After successful OAuth integration:

1. ✅ Gmail credentials are stored in MongoDB
2. ➡️ Set up n8n workflow to use these credentials
3. ➡️ Implement email processing with AI
4. ➡️ Store processed emails in MongoDB
5. ➡️ Display results in the frontend

## Additional Resources

- [Google OAuth 2.0 Documentation](https://developers.google.com/identity/protocols/oauth2)
- [Gmail API Documentation](https://developers.google.com/gmail/api)
- [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com/)
- [n8n Documentation](https://docs.n8n.io/)

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review Google Cloud Console logs
3. Check backend server logs (`backend/logs/`)
4. Verify MongoDB connection and data

---

**Last Updated:** November 5, 2025  
**Version:** 1.0.0

