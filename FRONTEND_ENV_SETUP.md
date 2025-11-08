# Frontend Environment Setup

## Create .env File

In your project root (same folder as `package.json`), create a file named `.env`:

```env
REACT_APP_BACKEND_URL=http://localhost:5000
```

## After Creating .env

**Restart your frontend**:

```powershell
# Press Ctrl+C to stop
# Then restart:
npm start
```

## Done!

Your frontend will now connect to the backend at `http://localhost:5000` to fetch processed emails from MongoDB.

---

## Alternative: .env.local

If `.env` doesn't work, create `.env.local` instead with the same content.

