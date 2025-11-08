# 🔧 Fix MongoDB Connection Error

## Error You're Seeing

```
❌ Failed to connect to MongoDB: MongooseServerSelectionError
Could not connect to any servers in your MongoDB Atlas cluster.
One common reason is that you're trying to access the database from an IP that isn't whitelisted.
```

## Quick Fix (5 Minutes)

### Step 1: Go to MongoDB Atlas
Open: https://cloud.mongodb.com/

### Step 2: Navigate to Network Access
1. Log in to your MongoDB Atlas account
2. Look at the left sidebar
3. Click **"Network Access"** (under Security section)

### Step 3: Add Your IP Address

**Method A: Add Current IP (Easiest)**
1. Click the **"ADD IP ADDRESS"** button (green button, top right)
2. Click **"ADD CURRENT IP ADDRESS"**
3. It will auto-detect your IP and fill it in
4. Click **"Confirm"**

**Method B: Allow All IPs (Development Only)**
1. Click **"ADD IP ADDRESS"** button
2. In the popup, enter: `0.0.0.0/0`
3. Description: `Allow all IPs (development)`
4. Click **"Confirm"**

⚠️ **Security Note:** `0.0.0.0/0` allows connections from any IP. This is fine for development but should be restricted in production.

### Step 4: Wait for Changes to Apply
- MongoDB takes about **1-2 minutes** to apply the IP whitelist changes
- You'll see a yellow "Pending" status that will turn green when ready

### Step 5: Restart Backend Server

After the IP is whitelisted (status shows green):

1. Stop the backend if it's running (Ctrl+C)
2. Start it again:

```bash
cd backend
npm run dev
```

You should see:
```
🚀 Gmail + n8n Automation Backend Server
Server running on: http://localhost:5000
MongoDB: Connected ✅
```

## Verify Connection

Test the backend is running:

```bash
curl http://localhost:5000/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2025-11-05T...",
  "uptime": 5.123,
  "environment": "development"
}
```

## Common Issues

### Issue 1: IP Changes Frequently (Dynamic IP)

**Solution:** Add `0.0.0.0/0` to allow all IPs during development

**Better Solution:** 
1. Get your current IP: Visit https://whatismyipaddress.com/
2. Add that specific IP to MongoDB Atlas
3. Re-add when your IP changes

### Issue 2: Behind Corporate Firewall/VPN

Your IP might be changing when connected to VPN.

**Solution:**
1. Disconnect from VPN
2. Add your actual public IP
3. Or add both VPN IP and home IP

### Issue 3: Multiple Network Locations

**Solution:** Add multiple IP addresses:
- Home IP
- Work IP  
- Coffee shop IP (if applicable)
- Or use `0.0.0.0/0` for development

## Visual Reference

### Where to Find Network Access

```
MongoDB Atlas Dashboard
├── Overview
├── Database (Clusters)
├── Network Access  ← Click here!
│   ├── IP Access List
│   │   └── ADD IP ADDRESS ← Click here!
│   └── Peering
├── Database Access
└── ...
```

### IP Whitelist Screen

```
┌─────────────────────────────────────────────┐
│  Network Access                             │
│  ┌──────────────────────────────────────┐  │
│  │  ADD IP ADDRESS                      │  │ ← Click this
│  └──────────────────────────────────────┘  │
│                                             │
│  Current Access List:                      │
│  ┌──────────────────────────────────────┐  │
│  │ IP Address          Comment   Status │  │
│  │ 192.168.1.100      My Home   Active  │  │
│  │ 0.0.0.0/0          Dev       Pending │  │
│  └──────────────────────────────────────┘  │
└─────────────────────────────────────────────┘
```

## Still Having Issues?

### Check Your Firewall

Windows Firewall might be blocking MongoDB port (27017):

```powershell
# Check if port 27017 is blocked
Test-NetConnection cluster0.4rtimue.mongodb.net -Port 27017
```

### Check Internet Connection

```bash
# Ping MongoDB Atlas
ping cluster0.4rtimue.mongodb.net
```

### Verify MongoDB Connection String

Check `backend/.env` file:

```env
MONGODB_URI=mongodb+srv://n8n_connection:KRfESdSxujtTrZsL@cluster0.4rtimue.mongodb.net/email-parser?retryWrites=true&w=majority&appName=Cluster0
```

Make sure:
- ✅ Username: `n8n_connection`
- ✅ Password: `KRfESdSxujtTrZsL`
- ✅ Cluster: `cluster0.4rtimue.mongodb.net`
- ✅ Database: `email-parser`

## Alternative: Use Local MongoDB (Advanced)

If you can't access MongoDB Atlas:

```bash
# Install MongoDB locally
# Windows: Download from https://www.mongodb.com/try/download/community

# Update backend/.env
MONGODB_URI=mongodb://localhost:27017/email-parser
```

## Summary

✅ **Do this:**
1. Go to MongoDB Atlas → Network Access
2. Click "ADD IP ADDRESS"
3. Click "ADD CURRENT IP ADDRESS" or enter `0.0.0.0/0`
4. Click "Confirm"
5. Wait 1-2 minutes
6. Restart backend: `cd backend && npm run dev`

🎉 **Backend should now connect successfully!**

---

**Need More Help?**
- MongoDB Atlas Docs: https://www.mongodb.com/docs/atlas/security-whitelist/
- Check backend terminal for error messages
- Make sure you're logged into the correct MongoDB Atlas account

**Last Updated:** November 5, 2025

