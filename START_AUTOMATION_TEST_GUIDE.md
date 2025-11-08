# 🧪 Start Automation - Testing Guide

## ✅ What Happens When You Click "Start Automation"

When you click the "Start Automation" button, here's the complete flow:

### Step 1: Frontend Validation ✓
```
1. Checks if Gmail account is selected
2. Checks if AI prompt is selected
3. Sends request to backend:
   POST /api/workflows/start
   {
     "email": "selected-account@gmail.com",
     "aiPromptId": "selected-prompt-id"
   }
```

### Step 2: Backend Processing ✓
```
1. Gets user OAuth credentials from MongoDB
   - Access token
   - Refresh token
   
2. Validates and refreshes access token if expired

3. Gets AI prompt text from MongoDB using promptId
   - Example: "Analyze this email and categorize it..."

4. Creates Gmail OAuth2 credentials in n8n
   - Stores access_token and refresh_token
   - Returns: gmailCredentialId

5. Creates MongoDB credentials in n8n
   - Stores MongoDB connection string
   - Returns: mongoCredentialId

6. Generates workflow from template with:
   ✓ Selected Gmail account email
   ✓ Selected AI prompt text
   ✓ Azure OpenAI credentials
   ✓ Gmail credential ID
   ✓ MongoDB credential ID

7. Creates workflow in n8n via API
   POST https://dev-n8n.dev.seliseblocks.com/api/v1/workflows

8. Activates the workflow
   PATCH https://dev-n8n.dev.seliseblocks.com/api/v1/workflows/{id}
   { "active": true }

9. Saves workflow ID to MongoDB
   - Links workflow to user account

10. Returns success response
```

### Step 3: Frontend Updates ✓
```
1. Shows success toast
2. Updates workflow status badge to "Active" 🟢
3. Displays workflow status panel
4. Enables "Stop Automation" button
```

---

## 🔧 The Workflow That Gets Created

### Workflow Name
```
Gmail AI Automation - selected-account@gmail.com
```

### Workflow Nodes

**1. Gmail Trigger**
- Checks for new emails every 1 minute
- Filter: INBOX + UNREAD
- With attachments enabled
- Uses your selected Gmail account credentials

**2. Parse Email Data**
- Extracts:
  - Email ID, Message ID, Thread ID
  - Subject, Sender
  - Body (plain text and HTML)
  - Attachments with download URLs
  - Received date

**3. Azure OpenAI Analysis**
- Sends to: `https://nashar-ai-foundry.cognitiveservices.azure.com`
- Model: `gpt-4.1-mini`
- Uses: **YOUR SELECTED AI PROMPT**
- Returns structured JSON with:
  - category
  - priority
  - sentiment
  - summary
  - actionItems
  - keyDates
  - tags

**4. Combine Results**
- Merges email data + AI analysis
- Formats for MongoDB

**5. Save to MongoDB**
- Collection: `emaildatas`
- Saves all processed data

**6. Mark as Read**
- Removes UNREAD label from Gmail

---

## 🧪 Testing Steps

### Test 1: Start Basic Automation

1. **Open** http://localhost:3000/gmail-config

2. **Select Gmail Account**
   - Choose: `bijoy.ruet.cse13@gmail.com`

3. **Create a Test Prompt** (if you haven't)
   - Click "Add New Prompt"
   - Name: "Email Categorizer"
   - Prompt: 
     ```
     Analyze this email and extract:
     1. Category (work/personal/notification/marketing/spam)
     2. Priority (high/medium/low)
     3. Sentiment (positive/neutral/negative)
     4. Summary (2-3 sentences)
     5. Action items
     6. Key dates
     
     Respond with JSON only.
     ```
   - Click "Save Prompt"

4. **Select AI Prompt**
   - Choose: "Email Categorizer"

5. **Click "Start Automation"**
   - Watch for success message
   - Status badge should turn green "Active"
   - Workflow status panel should appear

### Test 2: Verify Workflow in n8n

1. **Open n8n**: https://dev-n8n.dev.seliseblocks.com/workflows

2. **Find your workflow**
   - Name: "Gmail AI Automation - bijoy.ruet.cse13@gmail.com"
   - Status: Active ✓

3. **Click to view**
   - See all 6 nodes connected
   - Gmail Trigger → Parse → Azure OpenAI → Combine → Save → Mark Read

4. **Check credentials**
   - Gmail OAuth2: Should be created
   - MongoDB: Should be created

### Test 3: Send Test Email

1. **Send yourself a test email**
   ```
   To: bijoy.ruet.cse13@gmail.com
   Subject: Test - Project Meeting Tomorrow
   Body: 
   Hi,
   
   We have a project meeting tomorrow at 2 PM.
   Please prepare the status report and bring your laptop.
   
   Action items:
   - Prepare status report
   - Review code changes
   - Update documentation
   
   Deadline: Tomorrow 2 PM
   
   Thanks!
   ```

2. **Wait 1-2 minutes**
   - n8n checks every minute
   - Processing takes ~10-20 seconds

3. **Check Processed Emails**
   - Go to: http://localhost:3000/processed-emails
   - You should see your email with:
     - Category: "work"
     - Priority: "high"
     - Summary: AI-generated summary
     - Action items extracted
     - Key date: "Tomorrow 2 PM"

4. **Verify in MongoDB**
   ```javascript
   // MongoDB Compass or Shell
   db.emaildatas.find().sort({ processedAt: -1 }).limit(1).pretty()
   
   // You should see:
   {
     "emailId": "...",
     "subject": "Test - Project Meeting Tomorrow",
     "senderAddress": "...",
     "category": "work",
     "priority": "high",
     "sentiment": "positive",
     "summarizedContent": "...",
     "actualContent": "Full email body...",
     "actionItems": [
       "Prepare status report",
       "Review code changes",
       "Update documentation"
     ],
     "keyDates": ["Tomorrow 2 PM"],
     "attachments": [],
     "processedAt": "2025-02-01T...",
     "aiModel": "gpt-4.1-mini"
   }
   ```

5. **Check Gmail**
   - Email should be marked as read ✓

### Test 4: Stop Automation

1. **Click "Stop Automation"**
   - Red button on the right
   - Wait for confirmation

2. **Verify stopped**
   - Status badge disappears
   - Workflow status panel removed
   - Stop button hidden

3. **Check n8n**
   - Workflow should be deleted
   - Credentials should be cleaned up

---

## 🔍 Debugging

### If Workflow Creation Fails

**Check 1: n8n API Key**
```bash
# In backend/.env
N8N_API_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Check 2: n8n Host**
```bash
# In backend/.env
N8N_HOST=https://dev-n8n.dev.seliseblocks.com
```

**Check 3: Backend Logs**
Look for:
```
Error creating n8n workflow: ...
```

**Check 4: MongoDB Connection**
```
✅ MongoDB connected successfully
```

### If Emails Not Processing

**Check 1: Workflow Active?**
- Visit n8n UI
- Check workflow status is "Active"

**Check 2: Gmail Permissions**
- Ensure Gmail scopes include:
  - `https://www.googleapis.com/auth/gmail.readonly`
  - `https://www.googleapis.com/auth/gmail.modify`

**Check 3: n8n Executions**
- Go to n8n UI
- Click "Executions" tab
- Look for errors

**Check 4: Azure OpenAI**
- Verify API key is valid
- Check rate limits
- View n8n execution logs

---

## 📊 Expected Results

### After Starting Automation:

```
✅ Workflow created in n8n
✅ Gmail credentials stored in n8n
✅ MongoDB credentials stored in n8n
✅ Workflow activated
✅ Status badge shows "Active" 🟢
✅ Workflow ID saved to MongoDB
✅ Frontend shows workflow details
```

### When New Email Arrives:

```
⏰ n8n checks Gmail (every 1 min)
📧 Detects new unread email
📝 Extracts email content
🤖 Sends to Azure OpenAI with YOUR prompt
📊 Receives structured analysis
💾 Saves to MongoDB collection "emaildatas"
✅ Marks email as read in Gmail
```

### In MongoDB:

```
Collection: emaildatas

Document contains:
- emailId ✓
- subject ✓
- senderAddress ✓
- category ✓ (from AI)
- priority ✓ (from AI)
- sentiment ✓ (from AI)
- summarizedContent ✓ (from AI)
- actualContent ✓
- actionItems ✓ (from AI)
- keyDates ✓ (from AI)
- tags ✓ (from AI)
- attachments ✓ (with URLs)
- processedAt ✓
- aiModel: "gpt-4.1-mini" ✓
```

---

## 🎯 Success Criteria

✅ Can select any Gmail account  
✅ Can select any AI prompt  
✅ "Start Automation" creates workflow in n8n  
✅ Workflow uses selected email and prompt  
✅ Status shows "Active"  
✅ New emails are processed automatically  
✅ AI analyzes using custom prompt  
✅ Results saved to MongoDB  
✅ Can stop automation  
✅ Workflow and credentials cleaned up  

---

## 🚀 You're Ready!

Your automation system is **fully configured** and **ready to use**!

**Just click "Start Automation" and watch the magic happen!** ✨

The workflow will:
1. Monitor your selected Gmail account
2. Process emails with your selected AI prompt
3. Save categorized results to MongoDB
4. Mark emails as read

**All running automatically in n8n!** 🎉







