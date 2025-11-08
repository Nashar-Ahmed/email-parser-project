# ✅ n8n Configuration Complete!

## 🎯 What I Did

### 1. **Updated Environment Variables**
Added to `backend/.env`:
- n8n Host: `https://dev-n8n.dev.seliseblocks.com`
- n8n API Key: Configured ✅
- Azure OpenAI API Key: Configured ✅
- Azure OpenAI Endpoint: Configured ✅
- Azure OpenAI Model: `gpt-4.1-mini` ✅

### 2. **Created Azure OpenAI Workflow Template**
**File**: `backend/src/templates/gmail-workflow-azure.template.ts`

**Features:**
- ✅ Gmail Trigger (checks every minute for new emails)
- ✅ Parse Email Data (extracts sender, subject, body, attachments)
- ✅ Azure OpenAI Analysis (uses your GPT-4.1-mini model)
- ✅ Combine Results (merges email + AI analysis)
- ✅ Save to MongoDB (stores all processed data)
- ✅ Mark as Read (marks email as processed)

**Data Saved:**
- `category` - Email category (work/personal/notification/marketing/spam)
- `senderAddress` - Email sender
- `summarizedContent` - AI-generated summary
- `actualContent` - Full email body
- `attachments` - Array of attachment objects with download URLs
- `priority`, `sentiment`, `actionItems`, `keyDates`, `tags`

### 3. **Updated n8n Service**
**File**: `backend/src/services/n8n.service.ts`

**New Methods:**
- `createWorkflow()` - Creates workflow with credentials
- `createGmailCredentials()` - Stores Gmail OAuth in n8n
- `createMongoDBCredentials()` - Stores MongoDB connection in n8n
- `deleteCredentials()` - Cleans up credentials when stopping workflow

### 4. **Updated Workflow Controller**
**File**: `backend/src/controllers/workflow.controller.ts`

**Enhanced:**
- Passes Azure OpenAI configuration to workflow
- Stores n8n credential IDs in database
- Cleans up credentials when stopping workflow
- Uses user's AI prompts from database

### 5. **Updated UserCredentials Model**
**File**: `backend/src/models/UserCredentials.ts`

**Added Field:**
```typescript
n8nCredentials?: {
  gmailCredentialId?: string;
  mongoCredentialId?: string;
}
```

---

## 🔄 Workflow Flow

```
1. New Gmail Email Arrives
   ↓
2. n8n Gmail Trigger Detects It (every 1 minute)
   ↓
3. Parse Email Node Extracts:
   - Email ID, Message ID, Thread ID
   - Subject, Sender, Body
   - Attachments with download URLs
   ↓
4. Azure OpenAI Analysis Node:
   - Sends email to GPT-4.1-mini
   - Uses your custom AI prompt
   - Gets structured JSON response
   ↓
5. Combine Results Node:
   - Merges email data + AI analysis
   - Formats for MongoDB
   ↓
6. Save to MongoDB Node:
   - Saves to 'emaildatas' collection
   - Includes all metadata
   ↓
7. Mark as Read Node:
   - Removes UNREAD label from Gmail
```

---

## 📊 MongoDB Document Structure

```json
{
  // Email Info
  "emailId": "18d45...",
  "messageId": "<CABGRm3...>",
  "subject": "Meeting Tomorrow",
  "senderAddress": "boss@company.com",
  
  // AI Analysis
  "category": "work",
  "priority": "high",
  "sentiment": "neutral",
  "summarizedContent": "Brief AI summary of the email",
  "actionItems": ["Prepare report", "Book room"],
  "keyDates": ["Tomorrow 2 PM"],
  "tags": ["meeting", "urgent"],
  
  // Content
  "actualContent": "Full email body text...",
  "contentHtml": "<html>...</html>",
  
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
  "userEmail": "your@email.com",
  "receivedAt": "2025-02-01T10:30:00Z",
  "processedAt": "2025-02-01T10:31:15Z",
  "status": "processed",
  "aiModel": "gpt-4.1-mini"
}
```

---

## 🚀 How to Use

### Frontend UI Method (Recommended)

1. **Open** http://localhost:3000/gmail-config

2. **Connect Gmail** (if not already connected)
   - Click "Connect New Account"
   - Authorize Gmail access

3. **Create AI Prompts**
   - Go to "AI Prompt Configuration"
   - Click "Add New Prompt"
   - Enter your prompt instructions
   - Save

4. **Run Automation**
   - Click "Run Automation" button
   - Wait for success message
   - Workflow is now active!

### API Method

```bash
# Start workflow
curl -X POST http://localhost:5000/api/workflows/start \
  -H "Content-Type: application/json" \
  -d '{
    "email": "your-email@gmail.com",
    "aiPromptId": "optional-prompt-id"
  }'

# Check status
curl http://localhost:5000/api/workflows/status?email=your-email@gmail.com

# Stop workflow
curl -X POST http://localhost:5000/api/workflows/stop \
  -H "Content-Type: application/json" \
  -d '{
    "email": "your-email@gmail.com"
  }'
```

---

## 🧪 Testing

### Step 1: Start Automation
Click "Run Automation" in the UI

### Step 2: Send Test Email
Send yourself an email:
```
To: your-email@gmail.com
Subject: Test Automation
Body: This is a test. 
Action: Review report by Friday.
Meeting: Monday at 2 PM.
```

### Step 3: Wait 1-2 Minutes
n8n checks for new emails every minute

### Step 4: Check Results
- Go to "Processed Emails" page
- Or query MongoDB: `db.emaildatas.find().sort({processedAt:-1})`

---

## 🔧 Configuration Files Updated

✅ `backend/.env` - Added n8n and Azure OpenAI credentials  
✅ `backend/src/templates/gmail-workflow-azure.template.ts` - New workflow template  
✅ `backend/src/services/n8n.service.ts` - Updated service  
✅ `backend/src/controllers/workflow.controller.ts` - Enhanced controller  
✅ `backend/src/models/UserCredentials.ts` - Added credentials field  

---

## 📚 Documentation Created

✅ `N8N_WORKFLOW_GUIDE.md` - Complete user guide  
✅ `N8N_CONFIGURATION_SUMMARY.md` - This summary  

---

## ✨ Features

✅ **Automatic Gmail monitoring** (every 1 minute)  
✅ **Azure OpenAI GPT-4.1-mini integration**  
✅ **Custom AI prompts** from database  
✅ **Email categorization** (work/personal/notification/marketing/spam)  
✅ **Priority detection** (high/medium/low)  
✅ **Sentiment analysis** (positive/neutral/negative)  
✅ **Action items extraction**  
✅ **Key dates/deadlines identification**  
✅ **Attachment handling** with download URLs  
✅ **Automatic email marking** as read  
✅ **MongoDB storage** with full metadata  
✅ **Credential management** in n8n  
✅ **Workflow cleanup** when stopping  

---

## 🎉 Status

✅ **Backend**: Updated and restarting  
✅ **n8n Configuration**: Complete  
✅ **Azure OpenAI**: Configured  
✅ **Database Models**: Updated  
✅ **API Endpoints**: Ready  
✅ **Workflow Template**: Created  
✅ **Documentation**: Complete  

**Your n8n Gmail automation is ready to use!** 🚀

Simply click "Run Automation" in the UI to start processing emails!

