# REVERSE GEOCODING - QUICK REFERENCE GUIDE

## 📍 System Architecture

```
User clicks "Update Live Location"
          ↓
Browser requests GPS permission (navigator.geolocation)
          ↓
Device returns latitude, longitude
          ↓
Frontend sends to Backend: POST /api/location/reverse-geocode
          ↓
Backend calls Google Geocoding API (server-side, secret)
          ↓
Google returns formatted address
          ↓
Frontend auto-fills address field
          ↓
Child registration data sent with location metadata
          ↓
Database stores: latitude, longitude, timestamp, captured_by_role
```

**KEY POINT**: Google Maps API calls happen on BACKEND only. Frontend never touches Google APIs.

---

## 🚀 Quick Start (5 Minutes)

### Step 1: Get Google Maps API Key (2 min)
```
1. Go to: https://console.cloud.google.com
2. Create project (or use existing)
3. Enable APIs:
   - Geocoding API (search and ENABLE)
   - Maps JavaScript API (search and ENABLE)
4. Enable Billing (search "Billing" in menu)
5. Create API Key (Credentials menu)
6. Restrict to: Geocoding API only
```

### Step 2: Update .env (1 min)
```bash
# File: backend/.env
GOOGLE_MAPS_API_KEY=AIzaSy... (your 39-char key from step 1)
```

### Step 3: Restart Backend (1 min)
```bash
cd backend
# If requirements not installed:
python -m pip install -r requirements.txt

# Run:
python app.py
# Should start without errors
```

### Step 4: Test (1 min)
```bash
# Get JWT token (login first), then test:
curl -X GET http://localhost:5000/api/location/test-geocoding \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Should show: "✓ Configuration OK"
```

---

## 🧪 Testing Checklist

### ✓ Backend Ready?
```bash
python app.py
# Should print: "Running on http://127.0.0.1:5000" or similar
# Should print: "Database initialized successfully"
```

### ✓ API Key Valid?
```bash
# Test endpoint (requires auth):
GET http://localhost:5000/api/location/test-geocoding

Expected: status 200 with "Configuration OK"
```

### ✓ Frontend Works?
1. Open app in browser
2. Login as worker
3. Go to "Child Registration"
4. Step 2 (Parent Info)
5. Click blue "Update Live Location" button
6. Allow location permission
7. Should show: "Location Captured Successfully"
8. Address field should auto-fill

### ✓ Database Stores?
Login to database and query:
```sql
SELECT latitude, longitude, auto_location_captured, location_timestamp 
FROM children 
WHERE auto_location_captured = 1
LIMIT 1;
```

Should see coordinates, timestamp, flag=1

---

## 🚨 Quick Diagnostics

### Problem: "Reverse geocode failed"

**Check 1: Is .env updated?**
```bash
grep GOOGLE_MAPS_API_KEY backend/.env
# Should NOT show: AIzaSyYourKeyHere
# Should show: AIzaSyD... (39 characters)
```

**Check 2: Did you enable Billing?**
- Go to https://console.cloud.google.com/billing
- Must show enabled billing account
- Billing is REQUIRED (even free tier)

**Check 3: Is Geocoding API enabled?**
- Go to https://console.cloud.google.com/apis/library
- Search "Geocoding API"
- Must show "ENABLED" (blue button)

**Check 4: Test endpoint working?**
```bash
curl http://localhost:5000/api/location/test-geocoding \
  -H "Authorization: Bearer TOKEN"

# If 401: Not logged in
# If 500: API key problem
# If 200 with error: Check Google Cloud setup
```

**Check 5: Backend restarted?**
```bash
# After updating .env, must restart:
python app.py

# Test endpoint again
```

---

## 📱 Mobile Testing

### iOS (iPhone/iPad)
- Works on HTTPS only (not HTTP)
- User must allow location permission
- Uses Core Location (GPS)

### Android
- Works on HTTP for development (localhost)
- Works on HTTPS for production
- User must allow location permission
- Uses Google Play Services for location

### Testing on Device
```bash
# Get your computer's IP:
# Windows: ipconfig (look for IPv4)
# Mac/Linux: ifconfig (look for inet)

# Example: 192.168.1.100

# On mobile, visit: http://192.168.1.100:3000
# (if using Vite dev server on port 3000)

# Backend must be accessible:
# http://192.168.1.100:5000
```

---

## 🔧 Common Fixes

### "Backend configuration error: Invalid API key"
```
→ Your .env still has placeholder
→ Replace with REAL key from Google Cloud
→ Restart backend

WRONG: GOOGLE_MAPS_API_KEY=AIzaSyYourKeyHere
RIGHT: GOOGLE_MAPS_API_KEY=AIzaSyD1234567890... (39 chars)
```

### "Maps key not configured"
```
→ GOOGLE_MAPS_API_KEY environment variable not found
→ Check: backend/.env exists?
→ Check: File is in same folder as app.py?
→ Restart backend after creating/updating .env
```

### "REQUEST_DENIED from Google"
```
→ Billing NOT enabled (most common)
→ Go to: https://console.cloud.google.com/billing
→ Enable billing for this project
→ Wait 5 minutes for changes to propagate
→ Try again
```

### "ZERO_RESULTS from Google"
```
→ GPS coordinates are invalid (0,0)
→ Device GPS not working
→ Solution: Move outside, wait for GPS lock
```

### "Location Permission Denied"
```
→ User clicked "Deny" on browser permission
→ Solution: 
   - Mobile: Settings > App > Permissions > Location
   - Desktop: Browser settings > Location
```

### "Coordinates stored but address not filled"
```
→ This is normal!
→ User said "No" to overwrite confirmation
→ Coordinates are saved (latitude, longitude)
→ Manual address is preserved
→ That's the correct behavior
```

---

## 📊 Database Fields

After location capture, these fields are populated:

```sql
-- Standard fields (always filled)
latitude          REAL       -- GPS latitude
longitude         REAL       -- GPS longitude

-- Metadata fields (auto-filled by system)
auto_location_captured    INTEGER  -- 1 = GPS, 0 = manual
location_captured_by_role TEXT     -- 'worker', 'parent', 'supervisor'
location_timestamp        TIMESTAMP -- ISO 8601 format

-- Original field (preserved unless overwritten)
address           TEXT       -- Can be manual or auto-filled from GPS
```

---

## 🔓 Google Cloud URLs Reference

```
Google Cloud Console:
https://console.cloud.google.com

APIs Library:
https://console.cloud.google.com/apis/library

Credentials:
https://console.cloud.google.com/apis/credentials

Billing:
https://console.cloud.google.com/billing

Geocoding API:
https://developers.google.com/maps/documentation/geocoding/overview
```

---

## 📝 Integration Points

### Frontend → Backend
```javascript
// ChildRegistration.jsx
api.post('/api/location/reverse-geocode', {
  latitude: 12.9716,
  longitude: 77.5946
})
```

### Backend → Google
```python
# location_controller.py
requests.get('https://maps.googleapis.com/maps/api/geocode/json', 
  params={
    'latlng': '12.9716,77.5946',
    'key': GOOGLE_MAPS_API_KEY
  }
)
```

### Database Insert
```python
# child_controller.py
cursor.execute('''
  INSERT INTO children 
  (..., latitude, longitude, auto_location_captured, 
   location_captured_by_role, location_timestamp, ...)
  VALUES (..., 12.9716, 77.5946, 1, 'worker', '2026-02-25T10:30:00', ...)
''')
```

---

## 🎯 Success Indicators

✅ **Working System Shows**:
1. Click button → "Requesting location access..."
2. GPS acquires → "Location coordinates obtained (XX m accuracy)"
3. API called → "Calling reverse geocode API..."
4. Got address → "Location Captured Successfully"
5. Auto-fill → Address field fills automatically
6. DB store → Coordinates stored in database

❌ **Not Working Shows**:
1. Click button → Nothing happens or error immediately
2. "Reverse geocode failed" message
3. Address field NOT filled
4. Database shows NULL for latitude/longitude

---

## 📋 Deployment Checklist

Before deploying to production:

- [ ] Google Maps API key created (not placeholder)
- [ ] Billing enabled in Google Cloud
- [ ] Geocoding API enabled
- [ ] API key restricted to Geocoding API
- [ ] API key restricted to production domain
- [ ] Backend .env updated with real key
- [ ] Backend restarted after .env update
- [ ] Test endpoint returns "✓ Configuration OK"
- [ ] Frontend "Update Live Location" button tested
- [ ] Address auto-fills correctly
- [ ] Database columns exist (latitude, longitude, etc.)
- [ ] HTTPS enabled (production requirement)
- [ ] Logs monitored for errors
- [ ] Error messages appear in correct language (English + Telugu)

---

## 🆘 Still Not Working?

1. **Check backend logs**:
   ```
   Look for: [LOCATION] entries in terminal
   Shows: Request IDs, status, errors
   ```

2. **Check frontend logs**:
   ```
   Open browser: F12 > Console tab
   Look for: [LOCATION] entries
   Shows: GPS data, API calls, responses
   ```

3. **Test endpoint directly**:
   ```bash
   GET /api/location/test-geocoding
   Returns detailed diagnostic info
   ```

4. **Verify .env file**:
   ```bash
   cat backend/.env | grep GOOGLE_MAPS_API_KEY
   Should show REAL key, not placeholder
   ```

5. **Restart everything**:
   ```bash
   1. Stop backend (Ctrl+C)
   2. Stop frontend dev server (Ctrl+C)
   3. Start backend: python app.py
   4. Start frontend: npm run dev
   5. Test again
   ```

---

**Last Updated**: February 25, 2026
**Version**: 1.0 Production Ready
