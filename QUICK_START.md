# Quick Start Guide - Gmail OAuth Integration

This guide will help you get the Google OAuth2.0 integration up and running quickly.

## Prerequisites

- Node.js 16+ installed
- MongoDB Atlas account (credentials already configured)
- Google Cloud Console project with OAuth credentials

## Step 1: Install Dependencies

### Frontend
```bash
npm install
```

### Backend
```bash
cd backend
npm install
```

## Step 2: Configure Backend Environment

Run the setup script to create the `.env` file:

```bash
cd backend
npm run setup
```

This will create a `.env` file with all the necessary configuration, including:
- MongoDB connection string
- Google OAuth credentials
- Server ports and URLs

**⚠️ Important:** If you need to update the n8n API key or other settings, edit the `backend/.env` file manually.

## Step 3: Start the Backend Server

From the `backend` directory:

```bash
npm run dev
```

You should see:
```
🚀 Gmail + n8n Automation Backend Server
Server running on: http://localhost:5000
MongoDB: Connected ✅
```

## Step 4: Start the Frontend

From the root directory:

```bash
npm start
```

The frontend will start on `http://localhost:3000`

## Step 5: Test Google OAuth Integration

1. Open your browser and navigate to `http://localhost:3000`
2. Log in to the application (if required)
3. Navigate to **Gmail Configuration** page (from the sidebar)
4. Click the **"Connect Gmail"** button
5. A popup will open with Google's sign-in page
6. Sign in with your Gmail account
7. Grant the requested permissions:
   - Read Gmail messages
   - Modify Gmail messages
   - View your email address
   - View your profile information
8. The popup will close automatically
9. You'll see a success message: "Gmail account connected successfully"

## Step 6: Verify the Integration

### Check in the UI
- The Gmail configuration page should refresh and show your connected account
- Your email address should appear in the configurations list

### Check in MongoDB
1. Log in to [MongoDB Atlas](https://cloud.mongodb.com/)
2. Navigate to your cluster
3. Browse Collections → `email-parser` database → `usercredentials` collection
4. You should see a document with your email and encrypted tokens

### Test the API
```bash
# Check credential status
curl "http://localhost:5000/api/auth/status?email=your-email@gmail.com"
```

## How It Works

### OAuth Flow

1. **Frontend → Backend**: User clicks "Connect Gmail"
   - Frontend calls `GET /api/auth/google`
   - Backend generates Google OAuth URL
   - Frontend opens OAuth URL in popup

2. **User → Google**: User authenticates and grants permissions
   - Google redirects to `http://localhost:3000/auth/google/callback?code=...`

3. **Frontend → Backend**: Callback page exchanges code for tokens
   - Frontend extracts authorization code from URL
   - Calls `GET /api/auth/google/callback?code=...`
   - Backend exchanges code for access_token and refresh_token

4. **Backend → MongoDB**: Store credentials
   - Saves email, tokens, and expiry to `usercredentials` collection
   - Tokens are ready for use in n8n workflows

### Data Flow

```
User Browser (Frontend)
         ↓
    Google OAuth
         ↓
    Backend API
         ↓
    MongoDB Atlas
```

## API Endpoints

### Authentication
- `GET /api/auth/google` - Start OAuth flow
- `GET /api/auth/google/callback?code=...` - Handle OAuth callback
- `GET /api/auth/status?email=...` - Check credentials status
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/revoke` - Revoke credentials

### Health Check
- `GET /health` - Server health status

## Troubleshooting

### Backend won't start
```bash
# Check if MongoDB is accessible
curl https://cloud.mongodb.com

# Check if port 5000 is available
lsof -i :5000  # Mac/Linux
netstat -ano | findstr :5000  # Windows

# View backend logs for errors
cd backend
npm run dev
```

### Frontend won't start
```bash
# Check if port 3000 is available
lsof -i :3000  # Mac/Linux
netstat -ano | findstr :3000  # Windows

# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
npm start
```

### OAuth Popup Blocked
- Allow popups for `localhost:3000` in your browser settings
- Try using Chrome/Edge instead of Firefox

### "redirect_uri_mismatch" Error
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. APIs & Services → Credentials
3. Edit your OAuth 2.0 Client ID
4. Add this to Authorized redirect URIs:
   ```
   http://localhost:3000/auth/google/callback
   ```
5. Save and try again

### CORS Errors
- Make sure backend is running on port 5000
- Check that `ALLOWED_ORIGINS` in `backend/.env` includes `http://localhost:3000`
- Clear browser cache and try again

### No Refresh Token
- Revoke app access in [Google Account Settings](https://myaccount.google.com/permissions)
- Try OAuth flow again (Google will show consent screen again)

## File Structure

```
email-parser/
├── frontend (React app)
│   ├── src/
│   │   ├── components/blocks/google-sso-button/  # Google SSO button component
│   │   ├── pages/
│   │   │   ├── auth/google-callback.tsx          # OAuth callback handler
│   │   │   └── gmail-config/                     # Gmail config page
│   │   └── App.tsx                               # Updated with callback route
│   └── package.json
│
└── backend/
    ├── src/
    │   ├── controllers/auth.controller.ts         # OAuth handlers
    │   ├── services/googleAuth.service.ts         # Google API integration
    │   ├── models/UserCredentials.ts              # MongoDB schema
    │   ├── routes/auth.routes.ts                  # API routes
    │   ├── config/database.ts                     # MongoDB connection
    │   └── app.ts                                 # Express app with CORS
    ├── .env                                       # Environment variables (created by setup script)
    ├── setup-env.js                               # Setup script
    └── package.json
```

## What's Next?

After successfully connecting Gmail:

1. ✅ OAuth integration complete
2. ✅ Credentials stored in MongoDB
3. ➡️ Set up n8n workflows (see `SETUP_GUIDE.md`)
4. ➡️ Configure AI prompts for email processing
5. ➡️ Test email automation
6. ➡️ View processed emails

## Additional Documentation

- **Detailed OAuth Setup**: See `GOOGLE_OAUTH_SETUP.md`
- **Backend API Documentation**: See `backend/API_EXAMPLES.md`
- **n8n Workflow Setup**: See `backend/SETUP_GUIDE.md`
- **Backend Architecture**: See `backend/README.md`

## Support

If you encounter any issues not covered in this guide:

1. Check the detailed documentation in `GOOGLE_OAUTH_SETUP.md`
2. Review backend logs in the terminal
3. Check MongoDB Atlas for data
4. Verify Google Cloud Console configuration

---

**🎉 You're all set!** Your Gmail OAuth integration is ready to use.

**Last Updated:** November 5, 2025

