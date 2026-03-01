# ⚡ GET GOOGLE MAPS API KEY IN 5 MINUTES

## Problem
Your frontend shows "processing" forever because `VITE_GOOGLE_MAPS_API_KEY=AIzaSyYourKeyHere` is **PLACEHOLDER**, not real.

## Solution: Get Real Key (5 minutes)

### Option 1: Use Google Cloud Console (Recommended)

**Step 1**: Go to Google Cloud Console
```
https://console.cloud.google.com
```

**Step 2**: Create a project (if you don't have one)
- Click "Select a project" in the top left
- Click "NEW PROJECT"
- Name it: `BalSuraksha` 
- Click "CREATE"
- Wait 30 seconds

**Step 3**: Enable APIs
- Go to "APIs & Services" → "Library"
- Search for: `Maps` 
- Click **Google Maps Platform**

Then enable EACH of these:
- ✅ Maps JavaScript API
- ✅ Geocoding API
- ✅ Geolocation API (optional)

**For each one**:
1. Click the API name
2. Click "ENABLE" button (top)

**Step 4**: Create API Key
- Go to "APIs & Services" → "Credentials"
- Click "Create Credentials" button
- Select "API Key"
- A pop-up shows your KEY (39 characters, starts with `AIzaSy`)
- **COPY IT** ← You need this!

**Step 5**: Set Restrictions (IMPORTANT - 2 minutes)
- Still in Credentials, click your key
- Under "Application restrictions":
  - Select "HTTP referrers (web sites)"
- Under "Website restrictions", click "Add an HTTP referrer"
- Add EACH of these:
  ```
  http://localhost:3001/*
  http://localhost:5173/*
  http://localhost:5000/*
  http://127.0.0.1:*/*
  ```
- Click "SAVE"

**Step 6**: Enable Billing (Required - 2 minutes)
- Top left, click project name → **select billing account**
- If no billing account exists:
  - Click "CREATE BILLING ACCOUNT"
  - Add your card info  
  - Confirm
- This is FREE for the first $300/month

---

## Fast Implementation (1 minute)

Once you have your **39-character key** (looks like: `AIzaSyD1234567890abcdefghijklmnopqr`):

### Step 1: Update Frontend
Edit: `frontend/.env`

**Change this**:
```
VITE_GOOGLE_MAPS_API_KEY=AIzaSyYourKeyHere
```

**To this**:
```
VITE_GOOGLE_MAPS_API_KEY=AIzaSyD1234567890abcdefghijklmnopqr
```
(Use YOUR actual key, not this example)

### Step 2: Update Backend
Edit: `backend/.env`

**Change this**:
```
GOOGLE_MAPS_API_KEY=AIzaSyYourKeyHere
```

**To this**:
```
GOOGLE_MAPS_API_KEY=AIzaSyD1234567890abcdefghijklmnopqr
```
(Same key as frontend)

### Step 3: Restart Frontend
In terminal:
```bash
# The frontend should already be running on port 3001
# Stop it: Ctrl+C
# Then restart:
cd frontend
npm run dev
```

You should see:
```
VITE v4.5.14 ready in X ms
Local: http://localhost:3001/
```

### Step 4: Test
1. Open: http://localhost:3001
2. Login: anganwadi@demo.com / Demo@123
3. Go to: Child Registration → Step 2
4. Click: "Update Live Location"
5. Allow browser location permission
6. Wait 2-3 seconds → **Address should auto-fill** ✅

---

## Troubleshooting If Still Stuck

**Q: I can't enable Billing**  
A: Check if you have a credit card added. Google requires this even for free tier.

**Q: Maps still showing "Loading..."**  
A: Restart frontend with `npm run dev` after updating .env

**Q: "RequestDenied" error in console**  
A: The API restrictions are wrong. Go back to Credentials and check HTTP referrers include `http://localhost:3001/*`

**Q: "OVER_QUERY_LIMIT" error**  
A: You're testing too fast. Wait 1 minute between tests.

---

## Fastest Path Right Now

1. **Have your real API key?**
   - YES → Jump to "Fast Implementation" section above (1 minute)
   - NO → Follow "Option 1: Use Google Cloud" (5 minutes)

2. **After updating .env files**:
   - Stop frontend (Ctrl+C)
   - Run: `cd frontend && npm run dev`
   - Test location capture

---

## Why This Matters

| Setting | What Happens |
|---------|-------------|
| Placeholder key (`AIzaSyYourKeyHere`) | ❌ API fails to load → "processing" forever |
| Real key, no restrictions | ⚠️ Works but exposed to abuse |
| Real key + HTTP restrictions | ✅ Works + Secure (only from your localhost/domain) |

---

**Time to fix**: 5-6 minutes total  
**Result**: Location capture will work instantly  
**Backend required?**: No (frontend-only, much faster)

Go get your key! 🚀
