# 🔧 Fix: "credential type not found" Error

## ❌ The Problem

You're getting this error:
```
Failed to create Gmail credentials: req.body.type is not a known type
```

**Why?** The backend is trying to **create** new Gmail credentials automatically, but you've **already created them manually** in n8n!

---

## ✅ The Solution

Tell your backend to **use the existing credentials** instead of creating new ones.

---

## 🚀 Quick Fix (30 seconds)

### Option 1: Run the Update Script (Recommended)

```powershell
cd "D:\Email Parser Project\email-parser\backend"
node scripts/update-env-with-credentials.js
```

This will automatically add your credential IDs to the `.env` file.

Then **restart your backend**:
```powershell
# Stop backend (Ctrl+C)
# Then restart:
npm run dev
```

---

### Option 2: Manual Update

1. Open `backend/.env` in any text editor

2. Add these lines at the end:

```env
# Manual n8n Credentials
N8N_GMAIL_CREDENTIAL_ID=HiVCZ7G7uGjyZ6oI
N8N_MONGODB_CREDENTIAL_ID=gt1ycbDaZZ1jOrMU
N8N_AZURE_OPENAI_CREDENTIAL_ID=OHXuKPP7PfM1Ae4g
```

3. Save the file

4. Restart backend:
```powershell
# Stop backend (Ctrl+C in the terminal)
# Then restart:
cd backend
npm run dev
```

---

## ✅ Test It Works

After restarting the backend, you should see in the logs:

```
✓ Using manual Gmail credential from .env: HiVCZ7G7uGjyZ6oI
✓ Using manual MongoDB credential from .env: gt1ycbDaZZ1jOrMU
```

Now try creating a workflow again:
- Go to: http://localhost:3000/gmail-config
- Click "Start Automation"
- ✅ Should work now!

---

## 🎯 What Changed?

**Before:**
```typescript
// Backend tried to create credentials automatically
❌ Error: credential type not recognized
```

**After:**
```typescript
// Backend uses your existing credentials from .env
✅ Using manual Gmail credential: HiVCZ7G7uGjyZ6oI
✅ Workflow created successfully!
```

---

## 📋 Your Credential IDs (for reference)

| Service | Credential ID |
|---------|---------------|
| Gmail | `HiVCZ7G7uGjyZ6oI` |
| MongoDB | `gt1ycbDaZZ1jOrMU` |
| Azure OpenAI | `OHXuKPP7PfM1Ae4g` |

---

## 🔍 Verify .env File

Your `backend/.env` should now include:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb+srv://n8n_connection:KRfESdSxujtTrZsL@cluster0.4rtimue.mongodb.net/email-parser?retryWrites=true&w=majority&appName=Cluster0

# Google OAuth2.0 Configuration
GOOGLE_CLIENT_ID=185335138497-tdgusj0khed1pk2i32okkptq6t9auv66.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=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
GOOGLE_REDIRECT_URI=http://localhost:3000/auth/google/callback

# n8n Configuration
N8N_API_URL=http://localhost:5678/api/v1
N8N_API_KEY=your_n8n_api_key_here
N8N_HOST=http://localhost:5678

# Manual n8n Credentials  ← NEW SECTION
N8N_GMAIL_CREDENTIAL_ID=HiVCZ7G7uGjyZ6oI
N8N_MONGODB_CREDENTIAL_ID=gt1ycbDaZZ1jOrMU
N8N_AZURE_OPENAI_CREDENTIAL_ID=OHXuKPP7PfM1Ae4g
```

---

## ✅ Success Checklist

- [ ] Ran update script OR manually edited `.env`
- [ ] Credential IDs added to `.env` file
- [ ] Backend restarted (`npm run dev`)
- [ ] Backend logs show "Using manual credential from .env"
- [ ] Tested workflow creation - works now!

---

**That's it! The error should be gone now.** 🎉

