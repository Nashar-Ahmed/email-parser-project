# 🚀 n8n Gmail Automation Workflow - Complete Guide

## 📋 Overview

Your n8n workflow is now configured to automatically:
1. **Listen for new Gmail emails** (checks every minute)
2. **Extract email content** (subject, sender, body, attachments)
3. **Analyze with Azure OpenAI GPT-4.1-mini** using your custom AI prompts
4. **Categorize and summarize** emails intelligently
5. **Save to MongoDB** with all processed data

---

## ⚙️ Configuration Applied

### n8n Instance
- **URL**: `https://dev-n8n.dev.seliseblocks.com`
- **API Key**: Configured ✅

### Azure OpenAI Settings
- **Endpoint**: `https://nashar-ai-foundry.cognitiveservices.azure.com/openai/deployments/gpt-4.1-mini/chat/completions`
- **Model**: `gpt-4.1-mini`
- **API Version**: `2025-01-01-preview`
- **API Key**: Configured ✅

### Database
- **MongoDB**: Connected ✅
- **Collection**: `emaildatas`

---

## 🔄 Workflow Architecture

```
┌─────────────────┐
│  Gmail Trigger  │ ← Checks for new unread emails every minute
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Parse Email Data│ ← Extracts sender, subject, body, attachments
└────────┬────────┘
         │
         ▼
┌──────────────────┐
│ Azure OpenAI API │ ← Analyzes email using your AI prompt
└────────┬─────────┘
         │
         ▼
┌─────────────────┐
│ Combine Results │ ← Merges email data + AI analysis
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Save to MongoDB │ ← Stores processed email
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Mark as Read    │ ← Marks email as read in Gmail
└─────────────────┘
```

---

## 📊 Data Saved to MongoDB

Each processed email is saved with the following structure:

```json
{
  // Original Email Data
  "emailId": "18d45c2f3a1b5e89",
  "messageId": "<CABGRm3...@mail.gmail.com>",
  "threadId": "18d45c2f3a1b5e89",
  "subject": "Project Update Meeting",
  "senderAddress": "John Doe <john@example.com>",
  
  // AI Analysis Results
  "category": "work",
  "priority": "high",
  "sentiment": "positive",
  "summarizedContent": "Meeting scheduled for project status review on Friday at 2 PM. Key stakeholders to attend.",
  "actionItems": [
    "Prepare status report",
    "Book conference room",
    "Send calendar invite"
  ],
  "keyDates": ["Friday 2 PM"],
  "tags": ["meeting", "project", "deadline"],
  
  // Email Content
  "actualContent": "Full email body text...",
  "contentHtml": "<html>Full email HTML...</html>",
  
  // Attachments
  "attachments": [
    {
      "filename": "report.pdf",
      "mimeType": "application/pdf",
      "size": 245678,
      "url": "https://www.googleapis.com/gmail/v1/users/me/messages/.../attachments/..."
    }
  ],
  "hasAttachments": true,
  "attachmentCount": 1,
  
  // Metadata
  "userEmail": "your-email@gmail.com",
  "receivedAt": "2025-02-01T10:30:00Z",
  "processedAt": "2025-02-01T10:31:15Z",
  "status": "processed",
  "aiModel": "gpt-4.1-mini",
  "aiProcessedBy": "Azure OpenAI"
}
```

---

## 🚀 How to Use

### 1. **Connect Gmail Account** (Already Done ✅)
You have 2 connected accounts:
- bijoy.ruet.cse13@gmail.com
- bijoykhanbijoy33@gmail.com

### 2. **Create AI Prompts**
Go to the **AI Prompt Configuration** section and create prompts like:

**Example Prompt 1: Email Categorization**
```
Analyze this email and categorize it. Determine:
1. Category: work, personal, notification, marketing, or spam
2. Priority: high, medium, or low
3. Sentiment: positive, neutral, or negative
4. Extract a brief summary (2-3 sentences)
5. List any action items mentioned
6. Identify key dates or deadlines

Respond with valid JSON only.
```

**Example Prompt 2: Action Items Extraction**
```
Extract all action items and tasks from this email. For each item:
- What needs to be done
- Who is responsible (if mentioned)
- When it's due (if mentioned)
- Priority level

Provide the summary in JSON format.
```

**Example Prompt 3: Meeting Scheduler**
```
Analyze if this email contains meeting information. Extract:
- Meeting date and time
- Location (physical or virtual)
- Attendees
- Agenda items
- Required preparation

Format as JSON.
```

### 3. **Start Automation**
Click the **"Run Automation"** button on the Gmail Configuration page.

**What Happens:**
1. Backend creates Gmail OAuth2 credentials in n8n
2. Backend creates MongoDB credentials in n8n
3. Backend creates the workflow using your AI prompt
4. Workflow is activated automatically
5. n8n starts monitoring your Gmail inbox

### 4. **Monitor Processing**
Your emails will be processed automatically:
- New emails arrive → n8n detects them
- Azure OpenAI analyzes → Categories, summarizes
- MongoDB saves → Data ready for viewing

### 5. **View Processed Emails**
Go to **"Processed Emails"** page to see all analyzed emails.

---

## 🎯 API Endpoints

### Start Workflow
```http
POST /api/workflows/start
Content-Type: application/json

{
  "email": "your-email@gmail.com",
  "aiPromptId": "optional-prompt-id"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Workflow started successfully",
  "data": {
    "workflowId": "workflow-123",
    "email": "your-email@gmail.com"
  }
}
```

### Stop Workflow
```http
POST /api/workflows/stop
Content-Type: application/json

{
  "email": "your-email@gmail.com"
}
```

### Get Workflow Status
```http
GET /api/workflows/status?email=your-email@gmail.com
```

**Response:**
```json
{
  "success": true,
  "data": {
    "hasWorkflow": true,
    "workflowId": "workflow-123",
    "email": "your-email@gmail.com",
    "active": true,
    "name": "Gmail AI Automation - your-email@gmail.com",
    "createdAt": "2025-02-01T10:00:00Z",
    "updatedAt": "2025-02-01T10:00:00Z"
  }
}
```

### Get Workflow Executions
```http
GET /api/workflows/executions?email=your-email@gmail.com&limit=10
```

---

## 🧪 Testing the Workflow

### Step 1: Start the Automation
1. Open http://localhost:3000/gmail-config
2. Click **"Run Automation"**
3. Wait for success message

### Step 2: Send a Test Email
Send yourself an email with:
```
Subject: Test Email for Automation
Body: This is a test email to check the n8n workflow.
Please categorize this and extract action items:
- Task 1: Review the report by Friday
- Task 2: Send feedback to the team

Meeting scheduled for next Monday at 2 PM.
```

### Step 3: Wait for Processing
- n8n checks every minute
- Processing takes 10-20 seconds
- Email gets marked as read

### Step 4: Check MongoDB
```javascript
// In MongoDB Compass or Shell
db.emaildatas.find().sort({ processedAt: -1 }).limit(1)
```

### Step 5: View in UI
Go to **"Processed Emails"** page to see the result.

---

## 🔧 Troubleshooting

### Workflow Not Starting
**Symptom:** Error when clicking "Run Automation"

**Solutions:**
1. Check backend logs for errors
2. Verify n8n API key is valid
3. Check network connectivity to n8n instance

### Emails Not Being Processed
**Symptom:** New emails not appearing in processed emails

**Solutions:**
1. Check workflow status: `GET /api/workflows/status?email=...`
2. Verify workflow is active in n8n
3. Check Gmail permissions (scopes)
4. View n8n executions for errors

### Azure OpenAI Errors
**Symptom:** Emails processed but no AI analysis

**Solutions:**
1. Verify Azure OpenAI API key is valid
2. Check API endpoint and model name
3. Verify API quota/rate limits
4. Review n8n execution logs

### MongoDB Connection Errors
**Symptom:** Workflow runs but data not saved

**Solutions:**
1. Check MongoDB URI is correct
2. Verify network access to MongoDB
3. Check database user permissions
4. Review MongoDB connection logs

---

## 📈 Advanced Features

### Multiple AI Prompts
Create different prompts for different purposes:
- **Default Prompt**: General categorization
- **Work Prompt**: Extract project tasks
- **Personal Prompt**: Extract calendar events
- **Marketing Prompt**: Identify newsletters

### Workflow Customization
You can manually edit workflows in n8n:
1. Go to https://dev-n8n.dev.seliseblocks.com/workflows
2. Find your workflow: "Gmail AI Automation - your-email@gmail.com"
3. Click to edit
4. Modify nodes as needed

### Filtering Emails
Edit the Gmail Trigger node to filter specific emails:
- By label: `label:important`
- By sender: `from:boss@company.com`
- By subject: `subject:urgent`
- Combinations: `is:unread label:inbox from:team@company.com`

---

## 🔐 Security Notes

1. **Credentials**: All OAuth tokens and API keys are securely stored
2. **n8n Access**: Only your API key can access your workflows
3. **MongoDB**: Connection string is encrypted
4. **Tokens**: Gmail tokens auto-refresh when expired

---

## 📝 Environment Variables

These are configured in `backend/.env`:

```env
# n8n Configuration
N8N_HOST=https://dev-n8n.dev.seliseblocks.com
N8N_API_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Azure OpenAI Configuration
AZURE_OPENAI_API_KEY=tTSACqGxUJ66arPHlxoeHfls47CR2ouKoCT6e0GV1UIiMnxjt0UCJQQJ99BJACI8hq2XJ3w3AAAAACOG61u0
AZURE_OPENAI_ENDPOINT=https://nashar-ai-foundry.cognitiveservices.azure.com/openai/deployments/gpt-4.1-mini/chat/completions?api-version=2025-01-01-preview
AZURE_OPENAI_MODEL=gpt-4.1-mini
AZURE_OPENAI_API_VERSION=2024-12-01-preview

# MongoDB
MONGODB_URI=mongodb+srv://...

# Google OAuth
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GOOGLE_REDIRECT_URI=http://localhost:3000/auth/google/callback
```

---

## 🎉 Summary

✅ **n8n**: Connected to your instance  
✅ **Azure OpenAI**: GPT-4.1-mini configured  
✅ **Gmail**: OAuth2 authentication ready  
✅ **MongoDB**: Database connection established  
✅ **Workflow**: Template created and ready to deploy  
✅ **UI**: Frontend ready to start automation  

**Next Steps:**
1. Click "Run Automation" in the UI
2. Send a test email
3. View processed results in "Processed Emails" page

🚀 **Your AI-powered email automation is ready to go!**

