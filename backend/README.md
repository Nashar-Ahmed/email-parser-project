# Gmail + n8n Automation Backend

A comprehensive backend service that integrates Gmail OAuth2.0 authentication, n8n workflow automation, and MongoDB storage for automated email processing with AI.

## 🎯 Features

- **Gmail OAuth2.0 Integration**: Secure authentication and token management
- **n8n Workflow Automation**: Dynamic workflow creation and lifecycle management
- **MongoDB Storage**: Persistent storage for credentials, emails, and AI processing results
- **AI Email Processing**: Automated email analysis using AI (OpenAI/custom models)
- **Attachment Handling**: Support for email attachments with download links
- **RESTful API**: Clean API endpoints for all operations
- **TypeScript**: Fully typed codebase for better development experience

## 📋 Prerequisites

- Node.js (v18 or higher)
- MongoDB (Atlas or local instance)
- n8n instance running in Docker
- Google Cloud Console project with OAuth2.0 credentials
- OpenAI API key (for AI processing)

## 🚀 Quick Start

### 1. Clone and Install

```bash
cd backend
npm install
```

### 2. Configure Environment

Create a `.env` file based on `.env.example`:

```bash
cp .env.example .env
```

Update the following variables:

```env
# MongoDB
MONGODB_URI=mongodb+srv://n8n_connection:KRfESdSxujtTrZsL@cluster0.4rtimue.mongodb.net/gmail-automation?retryWrites=true&w=majority&appName=Cluster0

# Google OAuth2.0
GOOGLE_CLIENT_ID=185335138497-tdgusj0khed1pk2i32okkptq6t9auv66.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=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
GOOGLE_REDIRECT_URI=http://localhost:3000/auth/google/callback

# n8n Configuration
N8N_HOST=http://localhost:5678
N8N_API_KEY=your-n8n-api-key-here

# JWT Secret (generate a strong random string)
JWT_SECRET=your-super-secret-jwt-key-change-in-production
```

### 3. Start n8n (Docker)

```bash
docker run -d \
  --name n8n \
  -p 5678:5678 \
  -v ~/.n8n:/home/node/.n8n \
  -e N8N_BASIC_AUTH_ACTIVE=true \
  -e N8N_BASIC_AUTH_USER=admin \
  -e N8N_BASIC_AUTH_PASSWORD=admin \
  -e N8N_API_KEY=your-n8n-api-key-here \
  n8nio/n8n
```

### 4. Run the Application

**Development mode:**
```bash
npm run dev
```

**Production build:**
```bash
npm run build
npm start
```

## 📚 API Documentation

### Authentication Endpoints

#### Start OAuth Flow
```http
GET /auth/google
```

Response:
```json
{
  "success": true,
  "authUrl": "https://accounts.google.com/o/oauth2/v2/auth?...",
  "message": "Please visit the URL to authorize the application"
}
```

#### OAuth Callback
```http
GET /auth/google/callback?code={authorization_code}
```

Response:
```json
{
  "success": true,
  "message": "Authentication successful",
  "data": {
    "email": "user@example.com",
    "scopes": ["https://www.googleapis.com/auth/gmail.readonly"],
    "isActive": true
  }
}
```

#### Get Credentials Status
```http
GET /auth/status?email=user@example.com
```

#### Revoke Credentials
```http
POST /auth/revoke
Content-Type: application/json

{
  "email": "user@example.com"
}
```

### Workflow Endpoints

#### Start Workflow
```http
POST /workflow/start
Content-Type: application/json

{
  "email": "user@example.com",
  "aiPromptId": "optional-prompt-id"
}
```

Response:
```json
{
  "success": true,
  "message": "Workflow started successfully",
  "data": {
    "workflowId": "workflow-123",
    "email": "user@example.com"
  }
}
```

#### Stop Workflow
```http
POST /workflow/stop
Content-Type: application/json

{
  "email": "user@example.com"
}
```

#### Get Workflow Status
```http
GET /workflow/status?email=user@example.com
```

Response:
```json
{
  "success": true,
  "data": {
    "hasWorkflow": true,
    "workflowId": "workflow-123",
    "email": "user@example.com",
    "active": true,
    "name": "Gmail Automation - user@example.com"
  }
}
```

#### Get Workflow Executions
```http
GET /workflow/executions?email=user@example.com&limit=10
```

### Email Endpoints

#### Get Processed Emails
```http
GET /emails?email=user@example.com&page=1&limit=20
```

Query Parameters:
- `email` (required): User email
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 20)
- `status` (optional): Filter by status (pending/processing/completed/failed)
- `senderEmail` (optional): Filter by sender email

Response:
```json
{
  "success": true,
  "data": {
    "emails": [
      {
        "emailId": "email-123",
        "sender": "John Doe",
        "senderEmail": "john@example.com",
        "subject": "Important Update",
        "body": "Email content...",
        "processedResult": {
          "analysis": "AI analysis results...",
          "sentiment": "positive",
          "priority": "high"
        },
        "attachments": [],
        "receivedAt": "2025-01-01T10:00:00Z",
        "status": "completed"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 50,
      "totalPages": 3
    }
  }
}
```

#### Get Single Email
```http
GET /emails/{id}?email=user@example.com
```

#### Get Email Statistics
```http
GET /emails/stats/summary?email=user@example.com
```

Response:
```json
{
  "success": true,
  "data": {
    "total": 150,
    "byStatus": {
      "completed": 120,
      "pending": 20,
      "processing": 5,
      "failed": 5
    },
    "lastProcessed": {
      "processedAt": "2025-01-01T10:00:00Z",
      "subject": "Recent Email"
    }
  }
}
```

#### Search Emails
```http
GET /emails/search/query?email=user@example.com&query=invoice&page=1&limit=20
```

## 🗄️ Database Schema

### UserCredentials Collection
```typescript
{
  email: String,              // User's Gmail address (unique)
  accessToken: String,        // Gmail OAuth access token
  refreshToken: String,       // Gmail OAuth refresh token
  tokenExpiry: Date,          // Token expiration date
  scopes: [String],           // OAuth scopes granted
  isActive: Boolean,          // Whether credentials are active
  workflowId: String,         // Associated n8n workflow ID
  createdAt: Date,
  updatedAt: Date
}
```

### EmailData Collection
```typescript
{
  userEmail: String,          // Owner's email
  emailId: String,            // Gmail message ID (unique)
  messageId: String,          // Email Message-ID header
  threadId: String,           // Gmail thread ID
  sender: String,             // Sender name
  senderEmail: String,        // Sender email address
  subject: String,            // Email subject
  body: String,               // Plain text body
  bodyHtml: String,           // HTML body
  snippet: String,            // Email snippet/preview
  processedResult: Object,    // AI processing results
  aiPrompt: String,           // AI prompt used
  attachments: [{             // Email attachments
    filename: String,
    mimeType: String,
    size: Number,
    downloadUrl: String,
    attachmentId: String
  }],
  labels: [String],           // Gmail labels
  receivedAt: Date,           // When email was received
  processedAt: Date,          // When AI processing completed
  status: String,             // pending/processing/completed/failed
  error: String,              // Error message if failed
  createdAt: Date,
  updatedAt: Date
}
```

### AIPrompt Collection
```typescript
{
  userEmail: String,          // Owner's email
  name: String,               // Prompt name
  prompt: String,             // Actual AI prompt text
  description: String,        // Prompt description
  isActive: Boolean,          // Whether prompt is active
  isDefault: Boolean,         // Default prompt for user
  createdAt: Date,
  updatedAt: Date
}
```

## 🔄 n8n Workflow Structure

The system automatically creates n8n workflows with the following structure:

1. **Gmail Trigger**: Monitors inbox for new unread emails
2. **Parse Email Data**: Extracts and formats email information
3. **AI Processing**: Analyzes email content using AI
4. **Combine Data**: Merges original email with AI analysis
5. **Save to MongoDB**: Stores processed email in database
6. **Attachment Handler**: Processes attachments if present

## 🔒 Security Features

- Helmet.js for HTTP headers security
- CORS configuration
- Rate limiting on all endpoints
- Token refresh mechanism
- Secure credential storage
- Environment variable protection

## 🐛 Error Handling

All endpoints return consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "stack": "Stack trace (development only)"
}
```

## 📊 Monitoring

### Health Check
```http
GET /health
```

Response:
```json
{
  "status": "ok",
  "timestamp": "2025-01-01T10:00:00Z",
  "uptime": 123456,
  "environment": "production"
}
```

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage
```

## 🚢 Deployment

### Docker Deployment

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 3000
CMD ["node", "dist/index.js"]
```

Build and run:
```bash
docker build -t gmail-n8n-backend .
docker run -p 3000:3000 --env-file .env gmail-n8n-backend
```

## 📝 License

MIT

## 🤝 Contributing

Contributions are welcome! Please read the contributing guidelines first.

## 💡 Support

For issues and questions, please open a GitHub issue.

