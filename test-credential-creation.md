# 🧪 Test Credential Creation

## Quick Test Plan

Follow these steps to test the seamless credential management:

---

## ✅ Step 1: Check Current State

### **Check MongoDB:**
```javascript
// In MongoDB Compass or Studio 3T, run:
db.usercredentials.find({}, { 
  email: 1, 
  workflowId: 1, 
  'n8nCredentials.gmailCredentialId': 1,
  'n8nCredentials.mongoCredentialId': 1 
})
```

### **Check n8n:**
Go to: https://dev-n8n.dev.seliseblocks.com/credentials
- Look for any existing Gmail credentials
- Look for any MongoDB credentials

---

## ✅ Step 2: Test New User (No Existing Credentials)

1. **Open Frontend**: http://localhost:3000/gmail-config

2. **Connect Gmail Account** (if not already connected)
   - Click "Connect New Account"
   - Authorize with Google
   - You should see your email in the "Connected Gmail Accounts" list

3. **Create AI Prompt**
   - Click "Add New Prompt" in AI Prompt Configuration
   - Enter a name: "Test Categorization"
   - Enter prompt: "Categorize this email as work, personal, or spam"
   - Click "Save Prompt"

4. **Start Automation**
   - Select your Gmail account from dropdown
   - Select "Test Categorization" prompt from dropdown
   - Click "Start Automation"

5. **Watch Backend Logs** (Should show):
   ```
   🔧 Trying credential format: googleOAuth2Api
   Creating Gmail credentials in n8n for: your-email@gmail.com
   ✅ Gmail credentials created successfully with format: googleOAuth2Api
   Credential ID: [some-id]
   
   Creating MongoDB credentials via API...
   ✅ MongoDB credentials created successfully: [some-id]
   
   ✅ Workflow created with ID: [workflow-id]
   ```

6. **Verify Success**
   - Frontend should show "Automation Started" toast
   - Workflow status should show "Active" badge
   - Backend should have no errors

---

## ✅ Step 3: Test Credential Reuse (Same User)

1. **Stop the workflow**
   - Click "Stop Automation"
   - Wait for success message

2. **Start again**
   - Click "Start Automation" again
   - Select same account and prompt

3. **Watch Backend Logs** (Should show):
   ```
   ✓ Reusing existing Gmail credential for your-email@gmail.com: [cred-id]
   ✓ Reusing existing MongoDB credential: [cred-id]
   ✅ Workflow created with ID: [new-workflow-id]
   ```

4. **Verify**
   - No new credentials created in n8n
   - New workflow ID (different from first time)
   - Same credential IDs used

---

## ✅ Step 4: Test Multiple Users

1. **Connect another Gmail account**
   - Click "Connect New Account"
   - Authorize with a different Gmail

2. **Start automation for new user**
   - Select the new Gmail account
   - Select an AI prompt
   - Click "Start Automation"

3. **Watch Backend Logs** (Should show):
   ```
   🔧 Trying credential format: googleOAuth2Api
   Creating Gmail credentials in n8n for: new-email@gmail.com
   ✅ Gmail credentials created successfully
   
   ✓ Reusing existing MongoDB credential: [same-mongo-id]
   ```

4. **Verify**
   - NEW Gmail credential created for new user
   - SAME MongoDB credential reused
   - Each user has their own Gmail credential in n8n

---

## ✅ Expected Results Summary

### **First User, First Time:**
- ✅ Creates Gmail credential in n8n: `Gmail - user1@gmail.com`
- ✅ Creates MongoDB credential in n8n: `MongoDB - Email Parser`
- ✅ Creates workflow
- ✅ Saves credential IDs to MongoDB

### **First User, Second Time:**
- ✅ Reuses Gmail credential from MongoDB
- ✅ Reuses MongoDB credential from MongoDB
- ✅ Creates new workflow (different ID)
- ✅ No duplicate credentials

### **Second User, First Time:**
- ✅ Creates NEW Gmail credential: `Gmail - user2@gmail.com`
- ✅ Reuses EXISTING MongoDB credential
- ✅ Creates workflow
- ✅ Saves credential IDs to MongoDB

---

## 🔍 What to Check in n8n UI

Go to: https://dev-n8n.dev.seliseblocks.com/credentials

You should see:

### **Gmail Credentials:**
```
Gmail - user1@example.com
Gmail - user2@example.com
Gmail - user3@example.com
```
(One per connected Gmail account)

### **MongoDB Credentials:**
```
MongoDB - Email Parser
```
(Only one, shared by all users)

---

## ❌ If Something Fails

### **Error: "All credential formats failed"**

**Backend logs will show:**
```
🔧 Trying credential format: googleOAuth2Api
❌ Format 'googleOAuth2Api' failed: [error message]
🔧 Trying credential format: gmailOAuth2
❌ Format 'gmailOAuth2' failed: [error message]
🔧 Trying credential format: google
❌ Format 'google' failed: [error message]
```

**What to do:**
1. Copy the **last error message**
2. Send it to me
3. I'll adjust the credential format

**Quick fix:**
- Check n8n UI → Credentials → "+ Add Credential" → Search "Gmail"
- Tell me the exact name of the credential type
- Screenshot the fields it asks for

### **Error: "Request failed with status code 401"**

**Problem**: n8n API key is invalid

**Solution**:
```bash
# Check your .env file
cat backend/.env | Select-String "N8N_API_KEY"

# Should show: N8N_API_KEY=eyJhbGc...
```

### **Error: "Cannot connect to n8n"**

**Problem**: n8n host is wrong or n8n is down

**Solution**:
```bash
# Test n8n connection
curl https://dev-n8n.dev.seliseblocks.com/api/v1/workflows `
  -H "X-N8N-API-KEY: your-api-key"
```

---

## 📊 Success Indicators

✅ **Backend logs show**: "Gmail credentials created successfully"
✅ **Frontend shows**: "Automation Started" toast
✅ **n8n UI shows**: New credentials and workflows
✅ **MongoDB shows**: n8nCredentials field populated
✅ **Second run shows**: "Reusing existing credentials"

---

## 🎯 What I Need From You

After testing, please tell me:

1. **Did the first automation start successfully?**
   - Yes → Great! Everything works
   - No → Send me the backend error logs

2. **Did it reuse credentials on the second run?**
   - Yes → Perfect! Reuse logic works
   - No → Send me the backend logs

3. **What credential format worked?**
   - Check backend logs for: "✅ Gmail credentials created successfully with format: [format-name]"
   - This helps me optimize the order

4. **Any errors or unexpected behavior?**
   - Send me the exact error message
   - Send me screenshots if helpful

---

**Ready to test!** 🚀







