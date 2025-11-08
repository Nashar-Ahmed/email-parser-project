# 🔧 n8n Manual Credential Setup (Workaround)

## 🎯 The Problem

n8n's API is rejecting our credential creation because:
```
request.body.data requires property "serverUrl"
request.body.data requires property "sendAdditionalBodyProperties"
request.body.data requires property "additionalBodyProperties"
```

This means n8n's credential schema is different than expected. **The solution is to create credentials manually in n8n UI and use those.**

---

## ✅ Solution: Manual Credential Creation

### Step 1: Create Gmail OAuth2 Credential in n8n

1. **Open n8n**: https://dev-n8n.dev.seliseblocks.com/

2. **Go to Credentials**:
   - Click "Credentials" in left sidebar
   - OR go directly to: https://dev-n8n.dev.seliseblocks.com/credentials

3. **Create New Credential**:
   - Click "Add Credential" button (top-right)
   - Search for "Gmail"
   - Select "Gmail OAuth2 API" or "Google OAuth2 API"

4. **Configure Gmail Credential**:
   - **Name**: `Email Parser - Gmail`
   - **Client ID**: (paste from your Google Console)
     ```
     Your GOOGLE_CLIENT_ID from backend/.env
     ```
   - **Client Secret**: (paste from your Google Console)
     ```
     Your GOOGLE_CLIENT_SECRET from backend/.env
     ```
   - **Scopes**: (if asked)
     ```
     https://www.googleapis.com/auth/gmail.readonly
     https://www.googleapis.com/auth/gmail.modify
     ```

5. **Connect Account**:
   - Click "Connect my account" or "Sign in with Google"
   - Authorize Gmail access
   - Select the Gmail account: `bijoy.ruet.cse13@gmail.com`

6. **Save Credential**:
   - Click "Save"
   - **Note the Credential ID from the URL**:
     ```
     https://dev-n8n.dev.seliseblocks.com/credentials/[CREDENTIAL-ID]
                                                      ^^^^^^^^^^^^^^^^
     ```
   - Example: `65f1a2b3c4d5e6f7g8h9i0j1`

---

### Step 2: Create MongoDB Credential in n8n

1. **In n8n Credentials page**:
   - Click "Add Credential" button

2. **Select MongoDB**:
   - Search for "MongoDB"
   - Select "MongoDB"

3. **Configure MongoDB**:
   - **Name**: `Email Parser - MongoDB`
   - **Connection String**: (paste from your backend/.env)
     ```
     Your MONGODB_URI
     Example: mongodb+srv://username:password@cluster.mongodb.net/database
     ```

4. **Test Connection** (if available):
   - Click "Test" to verify it works

5. **Save Credential**:
   - Click "Save"
   - **Note the Credential ID from the URL**:
     ```
     https://dev-n8n.dev.seliseblocks.com/credentials/[CREDENTIAL-ID]
     ```
   - Example: `75a2b3c4d5e6f7g8h9i0j1k2`

---

### Step 3: Update Backend to Use Manual Credentials

Now we'll update the backend to skip credential creation and use your manually created ones.

**Option A: Environment Variables (Recommended)**

Add to `backend/.env`:
```env
N8N_GMAIL_CREDENTIAL_ID=65f1a2b3c4d5e6f7g8h9i0j1
N8N_MONGODB_CREDENTIAL_ID=75a2b3c4d5e6f7g8h9i0j1k2
```

Replace with your actual credential IDs from Step 1 and 2.

---

## 🔄 I'll Update the Code Now

Let me modify the backend to use these manual credential IDs...







