# 🔍 Find the Correct n8n Credential Type

Your n8n doesn't expose credential types via API. Let's find it through the UI instead!

---

## 🎯 Option 1: Check n8n UI (2 Minutes - EASIEST)

### **Step 1: Go to n8n**
Open: https://dev-n8n.dev.seliseblocks.com/

### **Step 2: Click "Credentials"**
Look for "Credentials" in the left sidebar

### **Step 3: Click "+ Add Credential" or "Create New"**

### **Step 4: Search for Gmail**
In the search box, type: `gmail` or `google`

### **Step 5: Take a Screenshot**
**Show me ALL the Gmail/Google options you see**

Example of what you might see:
- Gmail OAuth2
- Google OAuth2 API
- Google Service Account
- Google Sheets
- Etc.

### **Step 6: Click on the Gmail one**
Click on the Gmail credential option

### **Step 7: Check the URL or Page Title**
When the credential creation page opens, check:
- The URL (look for the credential type in the URL)
- The page title
- Any "type" field visible

**Send me a screenshot or tell me what you see!**

---

## 🎯 Option 2: Create One Manually (5 Minutes - GIVES US EXACT FORMAT)

This is the **BEST** option because once you create one, we can see exactly how it's formatted!

### **Step 1: Create Gmail Credential in n8n UI**

1. Go to: https://dev-n8n.dev.seliseblocks.com/credentials
2. Click "+ Add Credential"
3. Search for "Gmail" or "Google"
4. Select the Gmail OAuth option
5. Fill in:
   - **Client ID**: Copy from `backend/.env` → `GOOGLE_CLIENT_ID`
   - **Client Secret**: Copy from `backend/.env` → `GOOGLE_CLIENT_SECRET`
6. Click "Connect my account" or "Authorize"
7. Complete the Google OAuth flow
8. **Save** the credential
9. **Note the credential ID** (you'll see it in the URL or credential list)

### **Step 2: Create MongoDB Credential in n8n UI**

1. Click "+ Add Credential" again
2. Search for "MongoDB"
3. Select "MongoDB"
4. Fill in:
   - **Connection String**: Copy from `backend/.env` → `MONGODB_URI`
5. Test the connection
6. **Save** the credential
7. **Note the credential ID**

### **Step 3: Add IDs to .env**

Open `backend/.env` and add:

```env
# n8n Credentials (manually created)
N8N_GMAIL_CREDENTIAL_ID=your-gmail-credential-id-here
N8N_MONGODB_CREDENTIAL_ID=your-mongo-credential-id-here
```

### **Step 4: Restart Backend**

```powershell
# Stop backend (Ctrl+C in the terminal running it)

# Start backend
cd "D:\Email Parser Project\email-parser\backend"
npm run dev
```

### **Step 5: Test**

1. Go to: http://localhost:3000/gmail-config
2. Click "Start Automation"
3. It should work now using your manual credentials!

---

## 🎯 Option 3: Extract Type from Existing Workflow

If you have any existing workflows that use Gmail:

1. Go to: https://dev-n8n.dev.seliseblocks.com/workflows
2. Open any workflow that uses Gmail
3. Click on the Gmail node
4. Look at the "Credential" dropdown
5. **Tell me what credential type it shows**

---

## 🎯 Option 4: Check n8n Documentation

Visit your n8n instance and check:
- Settings → About → Version
- Then tell me the n8n version number

I can look up the correct credential types for that version.

---

## ❓ What I'm Looking For

I need to know the **exact credential type name** that n8n uses for Gmail. It could be:

- ✅ `gmailOAuth2`
- ✅ `googleOAuth2Api`
- ✅ `google`
- ✅ `gmail`
- ❓ Something else entirely

Once you tell me, I'll update the backend code to use the correct type!

---

## 🚀 Quick Fix (If You're In a Hurry)

**Use Option 2** - just create the credentials manually in n8n UI and add the IDs to `.env`. This will work immediately and let you continue testing while we figure out the correct credential type for automatic creation.

---

## 📸 What to Send Me

**Option 1**: Screenshot of the credential types available in n8n UI
**Option 2**: The credential IDs you created (we'll use manual approach)
**Option 3**: The credential type name from existing workflow
**Option 4**: Your n8n version number

Any of these will help me fix this! 😊







