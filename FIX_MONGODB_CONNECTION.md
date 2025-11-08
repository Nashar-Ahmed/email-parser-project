# 🔧 MongoDB Connection Error - Quick Fix

## ❌ Common MongoDB Errors

1. **"Could not connect to any servers in your MongoDB Atlas cluster"**
   - IP not whitelisted

2. **"bad auth: authentication failed"**
   - Wrong username/password

3. **"Connection timeout"**
   - Network issue or wrong connection string

4. **"ECONNREFUSED"**
   - MongoDB not running (for local MongoDB)

---

## ✅ Quick Fix Steps

### Step 1: Check Your IP Address

```powershell
# Get your current IP
(Invoke-WebRequest -Uri "https://api.ipify.org").Content
```

### Step 2: Whitelist IP in MongoDB Atlas

1. Go to: https://cloud.mongodb.com/
2. Select your project
3. Click "Network Access" in left sidebar
4. Click "Add IP Address"
5. Either:
   - Click "Add Current IP Address" (safest)
   - OR enter "0.0.0.0/0" to allow all IPs (development only!)
6. Click "Confirm"
7. Wait 1-2 minutes for it to take effect

### Step 3: Verify Connection String

Check `backend/.env`:
```env
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@cluster.mongodb.net/DATABASE?retryWrites=true&w=majority
```

**Make sure:**
- Username is correct (no spaces)
- Password is URL-encoded (special characters need encoding)
- Cluster address is correct
- Database name is specified

### Step 4: Test Connection

```powershell
cd "D:\Email Parser Project\email-parser\backend"
node -e "const mongoose = require('mongoose'); mongoose.connect(process.env.MONGODB_URI || require('dotenv').config() && process.env.MONGODB_URI).then(() => { console.log('✅ MongoDB connected!'); process.exit(0); }).catch(err => { console.error('❌ Connection failed:', err.message); process.exit(1); });"
```

---

## 🚀 Automated Fix Script

I'll create a script to automatically handle this!







