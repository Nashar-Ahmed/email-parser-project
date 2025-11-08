# 🚀 Quick Setup: MongoDB Credential Storage

## What This Does

Creates a MongoDB credential in n8n and saves the credential ID in MongoDB itself, so future workflows can retrieve it automatically without hardcoding IDs.

## ⚡ 3-Minute Setup

### Step 1: Make Sure Backend is Running

```bash
cd backend
npm run dev
```

### Step 2: Run the Test (Recommended)

This will create a MongoDB credential and verify everything works:

```bash
cd backend
node scripts/test-credential-storage.js
```

You should see:
```
✅ Credential created in n8n: abc123xyz
✅ Credential info saved to MongoDB
✅ Credential retrieved from MongoDB
✅ All tests completed successfully!
```

### Step 3: Create a Credential via API (Alternative)

```bash
# Replace with your actual MongoDB URI from .env
curl -X POST http://localhost:3001/api/credentials/mongodb \
  -H "Content-Type: application/json" \
  -d '{
    "mongodbUri": "YOUR_MONGODB_URI_HERE",
    "credentialName": "MongoDB - Email Parser"
  }'
```

**Success Response:**
```json
{
  "success": true,
  "message": "MongoDB credential created and saved successfully",
  "data": {
    "credentialId": "abc123xyz",
    "credentialName": "MongoDB - Email Parser",
    "credentialType": "mongoDb",
    "savedToMongoDB": true
  }
}
```

### Step 4: Verify It's Stored

```bash
# Get all stored credentials
curl http://localhost:3001/api/credentials

# Get just MongoDB credentials
curl "http://localhost:3001/api/credentials?type=mongoDb"
```

## 🎯 How to Use in Workflows

### Before (Hardcoded):
```typescript
const mongoCredentialId = 'abc123xyz'; // Had to know this ID
```

### After (Dynamic):
```typescript
// Automatically retrieves from MongoDB!
const result = await n8nService.createWorkflowWithStoredCredentials({
  userEmail: 'user@example.com',
  // ... other config
  mongodbUri: process.env.MONGODB_URI,
});

console.log('Using credential:', result.mongoCredentialId);
console.log('Retrieved from:', result.credentialsSource); // 'mongodb-storage'
```

## 📊 What Gets Stored in MongoDB

```javascript
{
  credentialId: "abc123xyz",           // ← Use this in workflows
  credentialName: "MongoDB - Email Parser",
  credentialType: "mongoDb",
  isActive: true,
  usageCount: 5,                       // Tracks how many times used
  lastUsed: "2025-11-05T10:30:00Z",
  createdAt: "2025-11-01T08:00:00Z",
  metadata: {
    connectionString: "mongodb://user:****@...", // Masked for security
    environment: "production"
  }
}
```

## 🔍 Useful API Endpoints

```bash
# Create MongoDB credential
POST /api/credentials/mongodb

# Get all credentials
GET /api/credentials

# Get MongoDB credential specifically
GET /api/credentials/mongoDb

# Get usage statistics
GET /api/credentials/stats

# Deactivate a credential
PATCH /api/credentials/:credentialId/deactivate

# Test workflow creation with stored credentials
POST /api/credentials/test-workflow
```

## ✅ Quick Test Checklist

- [ ] Backend is running (`npm run dev`)
- [ ] MongoDB is connected (check backend logs)
- [ ] n8n API key is configured (`N8N_API_KEY` in `.env`)
- [ ] Run test script: `node scripts/test-credential-storage.js`
- [ ] See success message
- [ ] Check n8n UI: credentials created
- [ ] Check MongoDB: `n8ncredentials` collection exists

## 🎉 Benefits

1. **No More Hardcoded IDs** - Pull credentials dynamically
2. **Track Usage** - See how often each credential is used
3. **Easy Management** - View all credentials via API
4. **Audit Trail** - Know when credentials were created/used
5. **Secure** - Passwords never stored in MongoDB, only IDs

## 🔧 Troubleshooting

### Error: "N8N_API_KEY is not set"
**Fix:** Add to `backend/.env`:
```env
N8N_API_KEY=your-n8n-api-key
N8N_HOST=https://your-n8n-instance.com
```

### Error: "Failed to create MongoDB credential"
**Fix:** Check n8n is running and accessible:
```bash
curl -H "X-N8N-API-KEY: your-key" https://your-n8n-instance.com/api/v1/credentials
```

### Error: "MongoDB connection failed"
**Fix:** Verify `MONGODB_URI` in `.env` is correct:
```bash
cd backend
node test-mongodb.js
```

### Error: "Backend API request failed"
**Fix:** Make sure backend is running on port 3001:
```bash
cd backend
npm run dev
```

## 📖 Full Documentation

For detailed information, see `CREDENTIAL_STORAGE_GUIDE.md`

## 🎓 Example Use Case

**Scenario:** You want to create multiple workflows for different users, all using the same MongoDB connection.

**Without this feature:**
- Manually create MongoDB credential in n8n UI
- Copy credential ID
- Hardcode it in your application
- Update code every time you recreate credentials

**With this feature:**
```typescript
// First time: Create and store
await n8nService.createMongoDBCredentialAndStore(process.env.MONGODB_URI);

// Every time after: Automatically retrieved!
const workflow1 = await n8nService.createWorkflowWithStoredCredentials(config1);
const workflow2 = await n8nService.createWorkflowWithStoredCredentials(config2);
const workflow3 = await n8nService.createWorkflowWithStoredCredentials(config3);

// All workflows use the same MongoDB credential from MongoDB storage
```

## 🚀 Ready to Use!

Now you can create workflows that automatically pull credentials from MongoDB. No more hardcoded credential IDs!

---

**Questions?** Check `CREDENTIAL_STORAGE_GUIDE.md` for detailed documentation.

