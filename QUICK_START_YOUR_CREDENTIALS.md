# ⚡ Quick Start - Your n8n Workflow

## Your Credentials
- 🗄️ MongoDB: `gt1ycbDaZZ1jOrMU`
- 🤖 Azure OpenAI: `OHXuKPP7PfM1Ae4g`
- 📧 Gmail: `HiVCZ7G7uGjyZ6oI` (bijoy.ruet.cse13@gmail.com)

---

## 🚀 3 Simple Steps

### 1️⃣ Save Credentials to MongoDB
```powershell
cd backend
node scripts/save-existing-credentials.js
```
✅ This saves your credential IDs to MongoDB

### 2️⃣ Create Workflow
```powershell
node scripts/create-workflow-with-saved-credentials.js
```
✅ This creates a workflow: Gmail → AI → MongoDB

### 3️⃣ Activate Workflow
Open n8n and toggle "Active" on your workflow
OR
```powershell
node scripts/activate-workflow.js <workflow-id-from-step-2>
```

---

## ✅ Done!

Your workflow is now:
- 📧 Monitoring Gmail for new emails
- 🤖 Processing them with Azure OpenAI
- 💾 Saving results to MongoDB

---

## 📊 Check Status

```powershell
# View saved credentials
node scripts/check-credentials.js

# View credential stats via API
curl http://localhost:3001/api/credentials/stats
```

---

## 🔗 Useful Links

- **n8n UI**: http://localhost:5678
- **Workflows**: http://localhost:5678/workflows
- **Credentials**: http://localhost:5678/credentials
- **Backend API**: http://localhost:3001/api/credentials

---

## 🆘 Problems?

**Credentials not saved?**
```powershell
# Re-run save script
cd backend
node scripts/save-existing-credentials.js
```

**Workflow not working?**
1. Check n8n is running
2. Check backend is running: `npm run dev`
3. Verify `N8N_API_KEY` in `.env`

**Need details?**
See `USE_YOUR_CREDENTIALS.md` for full guide

---

**That's it! You're all set! 🎉**

