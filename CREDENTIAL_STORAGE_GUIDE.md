# 🔐 MongoDB Credential Storage for n8n

## Overview

This feature allows you to create MongoDB credentials in n8n and automatically store their details (credential ID and name) in MongoDB itself. This enables future workflows to retrieve credentials from MongoDB without hardcoding credential IDs.

## 🎯 Benefits

1. **Centralized Credential Management** - Store all n8n credential references in MongoDB
2. **Dynamic Workflow Creation** - Pull credentials at runtime instead of hardcoding IDs
3. **Usage Tracking** - Track how often credentials are used
4. **Easy Retrieval** - Query credentials by type, name, or status
5. **Audit Trail** - Know when credentials were created and last used

## 📊 Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Workflow Execution Flow                   │
└─────────────────────────────────────────────────────────────┘

1. Create Credential in n8n
   └─> POST to n8n API with MongoDB connection string
       └─> n8n returns credential ID

2. Save to MongoDB
   └─> Store credential ID, name, type in MongoDB collection
       └─> Mask sensitive data for security

3. Retrieve for Workflows
   └─> Query MongoDB for credential by type/name
       └─> Get credential ID to use in workflow nodes

4. Execute Workflow
   └─> Use retrieved credential ID in workflow
       └─> Update usage count in MongoDB
```

## 🚀 Quick Start

### Step 1: Create MongoDB Credential via API

```bash
curl -X POST http://localhost:3001/api/credentials/mongodb \
  -H "Content-Type: application/json" \
  -d '{
    "mongodbUri": "mongodb+srv://user:pass@cluster.mongodb.net/database",
    "credentialName": "MongoDB - Production",
    "metadata": {
      "environment": "production",
      "description": "Main production database"
    }
  }'
```

**Response:**
```json
{
  "success": true,
  "message": "MongoDB credential created and saved successfully",
  "data": {
    "credentialId": "abc123xyz",
    "credentialName": "MongoDB - Production",
    "credentialType": "mongoDb",
    "savedToMongoDB": true
  }
}
```

### Step 2: Retrieve Credential for Workflow

```bash
# Get specific MongoDB credential
curl http://localhost:3001/api/credentials/mongoDb

# Get by name
curl "http://localhost:3001/api/credentials/mongoDb?name=MongoDB - Production"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "credentialId": "abc123xyz",
    "credentialName": "MongoDB - Production",
    "credentialType": "mongoDb",
    "description": "MongoDB credential for email parser workflows",
    "metadata": {
      "environment": "production",
      "connectionString": "mongodb://user:****@cluster.mongodb.net/database",
      "createdBy": "n8n-service"
    },
    "isActive": true,
    "usageCount": 5,
    "lastUsed": "2025-11-05T10:30:00.000Z",
    "createdAt": "2025-11-01T08:00:00.000Z"
  }
}
```

### Step 3: Use in Workflow Creation

```javascript
// In your workflow creation code
const n8nService = require('./services/n8n.service').default;

// Create workflow using stored credentials
const result = await n8nService.createWorkflowWithStoredCredentials({
  userEmail: 'user@example.com',
  accessToken: '...',
  refreshToken: '...',
  azureOpenAIKey: '...',
  azureOpenAIEndpoint: '...',
  azureOpenAIModel: 'gpt-4',
  mongodbUri: process.env.MONGODB_URI,
});

console.log('Workflow created:', result.workflowId);
console.log('MongoDB credential from:', result.credentialsSource);
// Output: mongodb-storage (pulled from MongoDB)
```

## 📡 API Endpoints

### 1. Create MongoDB Credential

**POST** `/api/credentials/mongodb`

Create a MongoDB credential in n8n and save to MongoDB.

**Request Body:**
```json
{
  "mongodbUri": "string (required)",
  "credentialName": "string (optional)",
  "metadata": "object (optional)"
}
```

---

### 2. Get All Credentials

**GET** `/api/credentials`

Get all credentials with optional filters.

**Query Parameters:**
- `type` - Filter by credential type (mongoDb, gmailOAuth2, etc.)
- `active` - Filter by active status (true/false)

**Example:**
```bash
curl "http://localhost:3001/api/credentials?type=mongoDb&active=true"
```

---

### 3. Get Specific Credential

**GET** `/api/credentials/:credentialType`

Get the most recent active credential of a specific type.

**Query Parameters:**
- `name` - Optional: Search for specific credential name

**Example:**
```bash
curl "http://localhost:3001/api/credentials/mongoDb?name=Production"
```

---

### 4. Get Credential Statistics

**GET** `/api/credentials/stats`

Get usage statistics for all credentials.

**Response:**
```json
{
  "success": true,
  "data": {
    "total": 10,
    "active": 8,
    "inactive": 2,
    "byType": {
      "mongoDb": 3,
      "gmailOAuth2": 5,
      "googleOAuth2Api": 2
    },
    "totalUsage": 150,
    "mostUsed": [
      {
        "credentialName": "MongoDB - Production",
        "credentialType": "mongoDb",
        "usageCount": 75,
        "lastUsed": "2025-11-05T10:30:00.000Z"
      }
    ]
  }
}
```

---

### 5. Deactivate Credential

**PATCH** `/api/credentials/:credentialId/deactivate`

Mark a credential as inactive in MongoDB (doesn't delete from n8n).

**Example:**
```bash
curl -X PATCH http://localhost:3001/api/credentials/abc123xyz/deactivate
```

---

### 6. Test Workflow with Stored Credentials

**POST** `/api/credentials/test-workflow`

Create a workflow using credentials stored in MongoDB.

**Request Body:**
```json
{
  "userEmail": "user@example.com",
  "accessToken": "...",
  "refreshToken": "...",
  "azureOpenAIKey": "...",
  "azureOpenAIEndpoint": "...",
  "azureOpenAIModel": "gpt-4",
  "mongodbUri": "mongodb+srv://...",
  "aiPrompt": "Optional custom prompt"
}
```

## 🧪 Testing

### Option 1: Run Test Script

```bash
cd backend

# Quick test (Backend API only)
node scripts/test-credential-storage.js

# Or specify test mode
node scripts/test-credential-storage.js quick
node scripts/test-credential-storage.js full
node scripts/test-credential-storage.js direct
```

**Test Modes:**
- `quick` - Test backend API only (fastest)
- `full` - Test direct n8n API + backend API (comprehensive)
- `direct` - Test n8n API and MongoDB directly (no backend)

### Option 2: Manual Testing with cURL

```bash
# 1. Create credential
curl -X POST http://localhost:3001/api/credentials/mongodb \
  -H "Content-Type: application/json" \
  -d '{"mongodbUri": "YOUR_MONGODB_URI"}'

# 2. Get all credentials
curl http://localhost:3001/api/credentials

# 3. Get stats
curl http://localhost:3001/api/credentials/stats

# 4. Get specific credential
curl http://localhost:3001/api/credentials/mongoDb
```

## 💾 MongoDB Schema

The credentials are stored in the `n8ncredentials` collection:

```javascript
{
  _id: ObjectId("..."),
  credentialId: "abc123xyz",           // n8n credential ID
  credentialName: "MongoDB - Production",
  credentialType: "mongoDb",           // enum: mongoDb, gmailOAuth2, etc.
  description: "Main production database",
  metadata: {
    environment: "production",
    connectionString: "mongodb://user:****@...",  // Masked
    createdBy: "n8n-service",
    // ... custom metadata
  },
  isActive: true,
  lastUsed: ISODate("2025-11-05T10:30:00.000Z"),
  usageCount: 5,
  createdAt: ISODate("2025-11-01T08:00:00.000Z"),
  updatedAt: ISODate("2025-11-05T10:30:00.000Z")
}
```

## 🔒 Security Features

1. **Password Masking** - MongoDB connection strings are masked before storage
2. **No Secrets in MongoDB** - Only credential IDs and names are stored, not actual passwords
3. **Active Status** - Deactivate credentials without deleting them
4. **Audit Trail** - Track when credentials were created and last used

## 📝 Usage in Code

### Create and Store Credential

```typescript
import n8nService from './services/n8n.service';

const result = await n8nService.createMongoDBCredentialAndStore(
  process.env.MONGODB_URI,
  'MongoDB - My Database',
  {
    environment: 'production',
    owner: 'team@company.com',
  }
);

console.log('Credential ID:', result.credentialId);
console.log('Saved to MongoDB:', result.savedToMongoDB);
```

### Retrieve Credential

```typescript
// Get latest MongoDB credential
const credential = await n8nService.getCredentialFromMongoDB('mongoDb');

if (credential) {
  console.log('Using credential:', credential.credentialId);
  // Use in workflow...
}
```

### Get All Credentials

```typescript
// Get all active MongoDB credentials
const credentials = await n8nService.getAllCredentialsFromMongoDB({
  credentialType: 'mongoDb',
  isActive: true,
});

credentials.forEach(cred => {
  console.log(`${cred.credentialName}: ${cred.credentialId}`);
});
```

### Create Workflow with Stored Credentials

```typescript
const result = await n8nService.createWorkflowWithStoredCredentials({
  userEmail: 'user@example.com',
  accessToken: googleAccessToken,
  refreshToken: googleRefreshToken,
  azureOpenAIKey: process.env.AZURE_OPENAI_KEY,
  azureOpenAIEndpoint: process.env.AZURE_OPENAI_ENDPOINT,
  azureOpenAIModel: 'gpt-4',
  mongodbUri: process.env.MONGODB_URI,
});

console.log('Workflow ID:', result.workflowId);
console.log('Credentials from:', result.credentialsSource);
// Possible values: 'mongodb-storage', 'newly-created', 'mixed'
```

## 🔧 Implementation Details

### Files Created/Modified

1. **New Model**: `backend/src/models/N8nCredentials.ts`
   - Mongoose schema for storing credential metadata

2. **Enhanced Service**: `backend/src/services/n8n.service.ts`
   - `createMongoDBCredentialAndStore()` - Create and store credential
   - `getCredentialFromMongoDB()` - Retrieve credential
   - `getAllCredentialsFromMongoDB()` - Get all credentials
   - `createWorkflowWithStoredCredentials()` - Create workflow using stored credentials
   - `deactivateCredentialInMongoDB()` - Deactivate credential

3. **New Controller**: `backend/src/controllers/credential.controller.ts`
   - HTTP endpoints for credential management

4. **New Routes**: `backend/src/routes/credential.routes.ts`
   - API routes for credential operations

5. **Updated App**: `backend/src/app.ts`
   - Registered credential routes

6. **Test Script**: `backend/scripts/test-credential-storage.js`
   - Comprehensive testing suite

## 🎓 Examples

### Example 1: Create Credential at Application Startup

```typescript
// In your app initialization
async function initializeCredentials() {
  const mongoCredential = await n8nService.getCredentialFromMongoDB('mongoDb');
  
  if (!mongoCredential) {
    console.log('No MongoDB credential found, creating one...');
    await n8nService.createMongoDBCredentialAndStore(
      process.env.MONGODB_URI,
      'MongoDB - Email Parser'
    );
    console.log('✅ MongoDB credential created and stored');
  } else {
    console.log('✅ Using existing MongoDB credential:', mongoCredential.credentialId);
  }
}
```

### Example 2: Create Workflow with Auto-Retrieved Credentials

```typescript
// Workflow creation automatically retrieves credentials from MongoDB
app.post('/api/workflows/create', async (req, res) => {
  try {
    const result = await n8nService.createWorkflowWithStoredCredentials({
      userEmail: req.body.email,
      accessToken: req.body.accessToken,
      refreshToken: req.body.refreshToken,
      azureOpenAIKey: process.env.AZURE_OPENAI_KEY,
      azureOpenAIEndpoint: process.env.AZURE_OPENAI_ENDPOINT,
      azureOpenAIModel: 'gpt-4',
      mongodbUri: process.env.MONGODB_URI,
    });

    res.json({
      success: true,
      workflowId: result.workflowId,
      message: `Credentials retrieved from: ${result.credentialsSource}`,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

### Example 3: Monitor Credential Usage

```typescript
// Get credential usage stats
app.get('/api/admin/credential-stats', async (req, res) => {
  const allCreds = await n8nService.getAllCredentialsFromMongoDB();
  
  const stats = {
    totalCredentials: allCreds.length,
    activeCredentials: allCreds.filter(c => c.isActive).length,
    totalUsage: allCreds.reduce((sum, c) => sum + c.usageCount, 0),
    byType: {},
  };

  allCreds.forEach(cred => {
    stats.byType[cred.credentialType] = 
      (stats.byType[cred.credentialType] || 0) + 1;
  });

  res.json(stats);
});
```

## ❓ FAQ

### Q: Is the MongoDB connection string stored in MongoDB?
**A:** No, only a masked version is stored for reference. The actual connection string is only stored in n8n.

### Q: What happens if I delete a credential from n8n?
**A:** The metadata will still exist in MongoDB. You should deactivate it using the API or manually update the `isActive` field.

### Q: Can I store other types of credentials?
**A:** Yes! The system supports any n8n credential type. Currently implemented for MongoDB, but can be extended to Gmail, Azure, etc.

### Q: How do I clean up old credentials?
**A:** Use the deactivate endpoint: `PATCH /api/credentials/:credentialId/deactivate`

### Q: Can I have multiple MongoDB credentials?
**A:** Yes! The system will use the most recently created active credential by default, or you can query by name.

## 🚀 Next Steps

1. **Run the test script** to validate your setup
2. **Create your first credential** via API
3. **Create a workflow** using stored credentials
4. **Monitor usage** with the stats endpoint
5. **Integrate** into your application workflows

## 📞 Support

For issues or questions:
1. Check the logs in `backend` console
2. Verify MongoDB connection
3. Verify n8n API key is configured
4. Run the test script for diagnostics

---

**Made with ❤️ for seamless credential management**

