# 🎯 Using Your n8n Credentials

You've manually created 3 credentials in n8n. Let's save them to MongoDB and create a workflow!

## 📋 Your Credentials

| Type | Name | ID |
|------|------|-----|
| 🗄️ MongoDB | MongoDB account | `gt1ycbDaZZ1jOrMU` |
| 🤖 Azure OpenAI | Azure Open AI account | `OHXuKPP7PfM1Ae4g` |
| 📧 Gmail | Gmail account | `HiVCZ7G7uGjyZ6oI` |
| | | (bijoy.ruet.cse13@gmail.com) |

---

## 🚀 Quick Start (3 Steps)

### Step 1: Save Credentials to MongoDB

This saves your credential IDs to MongoDB so they can be retrieved later:

```powershell
cd backend
node scripts/save-existing-credentials.js
```

**What this does:**
- Saves all 3 credential IDs to MongoDB
- Adds metadata (type, name, creation date)
- Enables usage tracking

**Expected Output:**
```
✅ Saved: MongoDB account (gt1ycbDaZZ1jOrMU)
✅ Saved: Azure Open AI account (OHXuKPP7PfM1Ae4g)
✅ Saved: Gmail account (HiVCZ7G7uGjyZ6oI)

📊 Summary:
   New credentials saved: 3
   Total processed: 3
```

---

### Step 2: Create Workflow Using Saved Credentials

This creates a workflow in n8n that uses your credentials:

```powershell
cd backend
node scripts/create-workflow-with-saved-credentials.js
```

**What this creates:**
```
Gmail Trigger → Azure OpenAI → Save to MongoDB
```

1. **Gmail Trigger** - Monitors your Gmail inbox for new emails
2. **Azure OpenAI** - Processes email content with AI
3. **MongoDB** - Saves processed data to your database

**Expected Output:**
```
✅ Retrieved credentials from MongoDB
✅ Gmail: Gmail account (HiVCZ7G7uGjyZ6oI)
✅ MongoDB: MongoDB account (gt1ycbDaZZ1jOrMU)
✅ Azure OpenAI: Azure Open AI account (OHXuKPP7PfM1Ae4g)
✅ Workflow created in n8n!

Workflow ID: xyz123abc
```

---

### Step 3: Activate the Workflow

**Option A: Via n8n UI (Recommended)**
1. Go to your n8n instance
2. Open the workflow
3. Click the "Active" toggle in the top right
4. Done! ✅

**Option B: Via Script**
```powershell
cd backend
node scripts/activate-workflow.js <workflow-id>
```

Replace `<workflow-id>` with the ID from Step 2.

---

## 🎯 What Happens Now?

Once activated:

1. **Email Arrives** → Your Gmail receives a new email
2. **Trigger Fires** → n8n detects the new email
3. **AI Processing** → Azure OpenAI extracts key information
4. **Data Saved** → Processed data stored in MongoDB

You can view the processed emails in MongoDB:
- Database: `email-parser`
- Collection: `processed_emails`

---

## 📊 Verify Everything Works

### Check Credentials in MongoDB
```powershell
cd backend
node scripts/check-credentials.js
```

Or use the API:
```powershell
curl http://localhost:3001/api/credentials
```

### View Credential Stats
```powershell
curl http://localhost:3001/api/credentials/stats
```

---

## 🔧 Workflow Details

The workflow uses this structure:

```javascript
{
  "nodes": [
    {
      "name": "Gmail Trigger",
      "type": "n8n-nodes-base.gmailTrigger",
      "credentials": {
        "gmailOAuth2": {
          "id": "HiVCZ7G7uGjyZ6oI"  // Your Gmail credential
        }
      }
    },
    {
      "name": "Azure OpenAI",
      "type": "@n8n/n8n-nodes-langchain.openAi",
      "credentials": {
        "openAiApi": {
          "id": "OHXuKPP7PfM1Ae4g"  // Your Azure credential
        }
      }
    },
    {
      "name": "Save to MongoDB",
      "type": "n8n-nodes-base.mongoDb",
      "credentials": {
        "mongoDb": {
          "id": "gt1ycbDaZZ1jOrMU"  // Your MongoDB credential
        }
      }
    }
  ]
}
```

---

## 🎓 Advanced Usage

### Update Environment Variables (Optional)

If you want to use these credentials as defaults, add to `backend/.env`:

```env
# Manual n8n Credentials
N8N_GMAIL_CREDENTIAL_ID=HiVCZ7G7uGjyZ6oI
N8N_MONGODB_CREDENTIAL_ID=gt1ycbDaZZ1jOrMU
N8N_AZURE_OPENAI_CREDENTIAL_ID=OHXuKPP7PfM1Ae4g
```

### Create Multiple Workflows

You can create multiple workflows using the same credentials:

```powershell
# Create workflow 1
node scripts/create-workflow-with-saved-credentials.js

# Create workflow 2 (run again)
node scripts/create-workflow-with-saved-credentials.js
```

Each workflow will automatically use the credentials from MongoDB.

### Monitor Usage

See how many times each credential is used:

```powershell
curl http://localhost:3001/api/credentials/stats
```

Output:
```json
{
  "success": true,
  "data": {
    "total": 3,
    "active": 3,
    "totalUsage": 15,
    "byType": {
      "mongoDb": 1,
      "azureOpenAI": 1,
      "gmailOAuth2": 1
    },
    "mostUsed": [
      {
        "credentialName": "Gmail account",
        "usageCount": 5
      }
    ]
  }
}
```

---

## 🔍 Troubleshooting

### Error: "Credential not found in MongoDB"

**Solution:** Run Step 1 first to save credentials:
```powershell
node scripts/save-existing-credentials.js
```

### Error: "Failed to create workflow"

**Check:**
1. ✅ Backend is running: `npm run dev`
2. ✅ `N8N_API_KEY` is set in `.env`
3. ✅ n8n is accessible at `N8N_HOST`

**Test n8n connection:**
```powershell
curl -H "X-N8N-API-KEY: YOUR_KEY" http://localhost:5678/api/v1/credentials
```

### Error: "MongoDB connection failed"

**Solution:**
```powershell
cd backend
node test-mongodb.js
```

Check your `MONGODB_URI` in `.env`.

### Workflow Created But Not Working

**Common Issues:**
1. Workflow is not activated → Activate it in n8n UI
2. Gmail OAuth needs re-authorization → Check n8n credentials page
3. Azure OpenAI key expired → Update credential in n8n

---

## 📞 Need Help?

### Check Logs
```powershell
# Backend logs
cd backend
npm run dev

# Watch for errors when creating workflow
```

### Verify Credentials in n8n
1. Go to: `http://localhost:5678/credentials`
2. Click each credential
3. Verify they're all green (connected)

### Test Individual Components

**Test MongoDB:**
```powershell
cd backend
node test-mongodb.js
```

**Test n8n API:**
```powershell
cd backend
node scripts/check-n8n-credential-types.js
```

---

## ✅ Success Checklist

- [ ] Saved credentials to MongoDB (Step 1)
- [ ] Created workflow in n8n (Step 2)
- [ ] Activated workflow (Step 3)
- [ ] Verified workflow appears in n8n UI
- [ ] Sent test email to Gmail
- [ ] Checked MongoDB for processed email
- [ ] Viewed credential usage stats

---

## 🎉 You're All Set!

Your email processing workflow is now running with your credentials!

**What's Happening:**
- 📧 Gmail is being monitored for new emails
- 🤖 AI processes email content automatically
- 💾 Results are saved to MongoDB
- 📊 Usage is tracked in real-time

**View Results:**
- n8n Executions: `http://localhost:5678/executions`
- MongoDB Data: Use MongoDB Compass or Studio 3T
- API Stats: `http://localhost:3001/api/credentials/stats`

---

**Questions?** Check `CREDENTIAL_STORAGE_GUIDE.md` for detailed documentation.

