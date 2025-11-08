# Setup Guide - Gmail + n8n Automation Backend

This guide will walk you through setting up the complete system from scratch.

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Google Cloud Console Setup](#google-cloud-console-setup)
3. [MongoDB Setup](#mongodb-setup)
4. [n8n Setup](#n8n-setup)
5. [Backend Setup](#backend-setup)
6. [Testing the System](#testing-the-system)
7. [Troubleshooting](#troubleshooting)

## Prerequisites

Ensure you have the following installed:

- **Node.js** (v18+): [Download](https://nodejs.org/)
- **npm** or **yarn**
- **Docker Desktop**: [Download](https://www.docker.com/products/docker-desktop)
- **MongoDB Atlas Account**: [Sign up](https://www.mongodb.com/cloud/atlas)
- **Google Cloud Console Account**: [Sign up](https://console.cloud.google.com/)

## Google Cloud Console Setup

### Step 1: Create a Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click "Select a Project" → "New Project"
3. Name: `Gmail n8n Automation`
4. Click "Create"

### Step 2: Enable Gmail API

1. Navigate to "APIs & Services" → "Library"
2. Search for "Gmail API"
3. Click "Enable"

### Step 3: Configure OAuth Consent Screen

1. Go to "APIs & Services" → "OAuth consent screen"
2. Select "External" (or "Internal" if using Google Workspace)
3. Fill in:
   - App name: `Gmail Automation`
   - User support email: Your email
   - Developer contact: Your email
4. Click "Save and Continue"
5. Add scopes:
   - `https://www.googleapis.com/auth/gmail.readonly`
   - `https://www.googleapis.com/auth/gmail.modify`
   - `https://www.googleapis.com/auth/userinfo.email`
   - `https://www.googleapis.com/auth/userinfo.profile`
6. Click "Save and Continue"
7. Add test users (your Gmail address)
8. Click "Save and Continue"

### Step 4: Create OAuth Credentials

1. Go to "APIs & Services" → "Credentials"
2. Click "Create Credentials" → "OAuth client ID"
3. Application type: "Web application"
4. Name: `Gmail Automation Backend`
5. Authorized redirect URIs:
   - `http://localhost:3000/auth/google/callback`
   - `http://localhost:3001/auth/google/callback` (if using different port)
6. Click "Create"
7. **IMPORTANT**: Copy your Client ID and Client Secret

## MongoDB Setup

### Option 1: MongoDB Atlas (Recommended)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Click "Connect"
4. Choose "Connect your application"
5. Copy the connection string
6. Replace `<password>` with your database password
7. Add database name: `/gmail-automation`

Your connection string should look like:
```
mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/gmail-automation?retryWrites=true&w=majority
```

### Option 2: Local MongoDB

```bash
docker run -d \
  --name mongodb \
  -p 27017:27017 \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=password \
  mongo:latest
```

Connection string:
```
mongodb://admin:password@localhost:27017/gmail-automation?authSource=admin
```

## n8n Setup

### Quick Start with Docker

```bash
docker run -d \
  --name n8n \
  -p 5678:5678 \
  -v ~/.n8n:/home/node/.n8n \
  -e N8N_BASIC_AUTH_ACTIVE=true \
  -e N8N_BASIC_AUTH_USER=admin \
  -e N8N_BASIC_AUTH_PASSWORD=admin \
  -e N8N_API_KEY=n8n_api_key_$(openssl rand -hex 16) \
  n8nio/n8n
```

### Get n8n API Key

1. Open n8n: http://localhost:5678
2. Login with admin/admin
3. Go to Settings → API
4. Generate new API key
5. Copy the key

### Configure MongoDB Credentials in n8n

1. In n8n, go to "Credentials"
2. Click "Add Credential"
3. Search for "MongoDB"
4. Fill in:
   - **Name**: `MongoDB Gmail Automation`
   - **Connection String**: Your MongoDB connection string
5. Click "Save"

### Configure OpenAI Credentials in n8n

1. Go to "Credentials"
2. Click "Add Credential"
3. Search for "OpenAI"
4. Fill in:
   - **Name**: `OpenAI`
   - **API Key**: Your OpenAI API key
5. Click "Save"

## Backend Setup

### Step 1: Install Dependencies

```bash
cd backend
npm install
```

### Step 2: Configure Environment Variables

Create `.env` file:

```bash
cp .env.example .env
```

Edit `.env` with your values:

```env
# Server
PORT=3000
NODE_ENV=development

# MongoDB
MONGODB_URI=your-mongodb-connection-string

# Google OAuth
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REDIRECT_URI=http://localhost:3000/auth/google/callback

# n8n
N8N_HOST=http://localhost:5678
N8N_API_KEY=your-n8n-api-key

# JWT
JWT_SECRET=$(openssl rand -base64 32)
JWT_EXPIRES_IN=7d

# CORS
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
```

### Step 3: Build and Run

**Development mode:**
```bash
npm run dev
```

**Production mode:**
```bash
npm run build
npm start
```

### Step 4: Verify Installation

```bash
curl http://localhost:3000/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2025-01-05T10:00:00.000Z",
  "uptime": 123,
  "environment": "development"
}
```

## Testing the System

### 1. Test OAuth Flow

```bash
# Get auth URL
curl http://localhost:3000/auth/google
```

Open the returned `authUrl` in your browser and authorize the app.

### 2. Test Workflow Creation

```bash
curl -X POST http://localhost:3000/workflow/start \
  -H "Content-Type: application/json" \
  -d '{
    "email": "your-email@gmail.com"
  }'
```

### 3. Test Email Retrieval

```bash
curl "http://localhost:3000/emails?email=your-email@gmail.com&page=1&limit=10"
```

### 4. Test Workflow Status

```bash
curl "http://localhost:3000/workflow/status?email=your-email@gmail.com"
```

## Using Docker Compose

For a complete setup with one command:

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down
```

## Troubleshooting

### Issue: OAuth redirect not working

**Solution:**
1. Verify redirect URI in Google Cloud Console matches exactly
2. Check that `GOOGLE_REDIRECT_URI` in `.env` is correct
3. Ensure port 3000 is not blocked by firewall

### Issue: n8n API connection failed

**Solution:**
1. Verify n8n is running: `docker ps`
2. Check n8n logs: `docker logs n8n`
3. Verify API key is correct
4. Test n8n API: `curl http://localhost:5678/api/v1/workflows -H "X-N8N-API-KEY: your-key"`

### Issue: MongoDB connection failed

**Solution:**
1. Verify connection string is correct
2. Check if IP is whitelisted in MongoDB Atlas
3. Test connection with MongoDB Compass
4. Check firewall rules

### Issue: Gmail API quota exceeded

**Solution:**
1. Check quotas in Google Cloud Console
2. Request quota increase if needed
3. Implement exponential backoff in n8n workflow

### Issue: Workflow not processing emails

**Solution:**
1. Check if workflow is active in n8n
2. Verify Gmail credentials in n8n
3. Check n8n execution logs
4. Ensure email matches filter criteria (unread, in inbox)

## Next Steps

1. **Set up frontend**: Connect your React frontend to the backend API
2. **Configure webhook URL**: For production, set up proper webhook URL in n8n
3. **Add monitoring**: Set up logging and monitoring (Sentry, DataDog, etc.)
4. **Enable HTTPS**: Use Let's Encrypt for production deployment
5. **Set up CI/CD**: Automate testing and deployment

## Additional Resources

- [Google OAuth2.0 Documentation](https://developers.google.com/identity/protocols/oauth2)
- [n8n Documentation](https://docs.n8n.io/)
- [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com/)
- [Express.js Documentation](https://expressjs.com/)

## Support

For issues and questions:
- Check the [GitHub Issues](https://github.com/your-repo/issues)
- Read the [API Documentation](./README.md)
- Contact support team

## Security Checklist

Before going to production:

- [ ] Change all default passwords
- [ ] Use strong JWT secret
- [ ] Enable HTTPS
- [ ] Set up proper CORS origins
- [ ] Enable rate limiting
- [ ] Add authentication middleware
- [ ] Set up monitoring and alerts
- [ ] Regular security audits
- [ ] Keep dependencies updated
- [ ] Use environment-specific configs
- [ ] Enable MongoDB encryption at rest
- [ ] Set up backup strategy

