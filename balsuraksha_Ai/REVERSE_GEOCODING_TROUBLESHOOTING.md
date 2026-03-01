# REVERSE GEOCODING TROUBLESHOOTING GUIDE

## Problem: "Reverse Geocode Failed" Error

When clicking "Update Live Location (ప్రత్యక్ష స్థానం నవీకరణ)" button during child registration, users see:

```
❌ Reverse geocode failed
```

Or more detailed errors:

```
❌ Server configuration error: Maps API key not set
❌ Invalid API key
❌ Reverse geocoding service unavailable
```

---

## 🔍 DIAGNOSTIC DECISION TREE

### Step 1: Is the Backend Running?

```bash
# Try to access backend
curl http://localhost:5000/api/health
```

✅ **If you see**:
```json
{"status": "Server is running", "timestamp": "..."}
```
→ Backend is running, go to Step 2

❌ **If you see**:
```
curl: (7) Failed to connect to localhost:5000
```
→ **SOLUTION**: Start backend
```bash
cd backend
python app.py
```

---

### Step 2: Is the .env File Configured?

```bash
# Check what's in .env
cat backend/.env
```

✅ **If you see**:
```
GOOGLE_MAPS_API_KEY=AIzaSy... (39 characters, no "YourKey")
```
→ .env looks good, go to Step 3

❌ **If you see**:
```
GOOGLE_MAPS_API_KEY=AIzaSyYourKeyHere
```
→ **SOLUTION**: Replace placeholder with real key
1. Read: [REVERSE_GEOCODING_SETUP.md](#)
2. Get real key from Google Cloud Console
3. Update .env
4. Save
5. Restart backend: `python app.py`

❌ **If you see**:
```
GOOGLE_MAPS_API_KEY not set
```
→ **SOLUTION**: Add to .env
```
GOOGLE_MAPS_API_KEY=AIzaSy... (your actual key)
```

---

### Step 3: Test Geocoding Configuration

```bash
# This requires a JWT token. First, login via the app or get a test token.
# Then run:

curl -X GET http://localhost:5000/api/location/test-geocoding \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```

✅ **If you get**:
```json
{
  "api_key_configured": true,
  "api_key_valid": true,
  "google_api_reachable": true,
  "test_result": "✓ API working! Test reverse-geocode returned: Bangalore, Karnataka 560001, India",
  "status": "✓ Configuration OK"
}
```
→ Configuration is OK, go to Step 4 (Frontend testing)

❌ **If you see error**:
```json
{
  "api_key_configured": false,
  "errors": ["GOOGLE_MAPS_API_KEY environment variable not set"]
}
```
→ Variable not found, check Step 2

❌ **If you see**:
```json
{
  "api_key_configured": true,
  "api_key_valid": false,
  "errors": ["GOOGLE_MAPS_API_KEY is set to placeholder value"]
}
```
→ Replace placeholder, see Step 2

❌ **If you see**:
```json
{
  "api_key_valid": true,
  "google_api_reachable": false,
  "google_status": "REQUEST_DENIED",
  "errors": ["Possible causes: API key disabled, API not enabled, key restrictions"]
}
```
→ Google Cloud issue, see below ⬇️

---

## 🌐 Google Cloud Issues

### Error: REQUEST_DENIED

**Cause**: Google Cloud is denying the API key

**Check 1: Billing Enabled?**
```
1. Go to: https://console.cloud.google.com/billing
2. Look for: "Billing account" with project name
3. Must show: Status = "Active" (green)

If NOT active:
1. Click "Link a Billing Account"
2. Create new or select existing
3. Add payment method
4. Click "Set as Primary Billing Account"
```

**Check 2: Geocoding API Enabled?**
```
1. Go to: https://console.cloud.google.com/apis/library
2. Search for: "Geocoding API"
3. Click on it
4. Check: Blue button says "MANAGE" (if enabled) 
          or "ENABLE" (if not enabled)

If disabled:
1. Click "ENABLE" button
2. Wait 5-10 seconds
3. Button changes to "MANAGE"
```

**Check 3: API Key Restrictions**
```
1. Go to: https://console.cloud.google.com/apis/credentials
2. Find your API key in list
3. Click on it
4. Look for "API restrictions"
5. Must show: "Geocoding API" selected
   (NOT "Unrestricted" or other APIs)

If wrong:
1. Click "Edit"
2. Under "API restrictions", select "Restrict key"
3. Choose only "Geocoding API"
4. Click "Save"
5. Wait 1-2 minutes for propagation
```

**Check 4: Wait for Propagation**
```
After making changes to API key or permissions:
- Wait 2-3 minutes
- Try test endpoint again
- If still failing, restart backend: python app.py
```

---

## 📱 GPS / Browser Issues

### Error: "Location Permission Denied"

**Browser Permission**:
1. Click the **lock icon** in address bar
2. Find "Location"
3. Change from "Block" to "Allow"
4. Try again

**Mobile Permissions**:
- **Android**: Settings → Apps → [App] → Permissions → Location → Allow
- **iOS**: Settings → [App] → Location → While Using or Always

### Error: "Location Unavailable"

**Cause**: Device has no GPS signal

**Solutions**:
1. Go outside (away from trees, buildings)
2. Wait 30-60 seconds for GPS lock
3. Try with clear sky view
4. Check if location services enabled:
   - **Windows**: Settings > Privacy & Security > Location
   - **Mac**: System Preferences > Security & Privacy > Privacy > Location Services
   - **Android**: Settings > Location
   - **iOS**: Settings > Privacy > Location Services

### Error: "Location Request Timeout"

**Cause**: GPS took >15 seconds to respond

**Solutions**:
1. Try in outdoor location with clear sky
2. Check if other apps using GPS (close them)
3. Restart GPS: Turn location off/on in settings
4. Try again

---

## 🖥️ Backend Issues

### Error: "Reverse geocoding service unavailable"

**Cause 1: Google API timeout**
```
→ Network latency to Google API
→ Solution: Check internet connection
→ Try again (usually temporary)
```

**Cause 2: Network error**
```
→ Backend can't reach Google API
→ Solution: Check backend internet connection
→ Verify firewall isn't blocking googleapis.com
```

**Cause 3: Backend not restarted after .env change**
```
→ Configuration loaded at startup
→ Solution: Restart backend
```

### Check Backend Logs

When backend is running, look at terminal output for location requests:

```
[LOCATION] Starting geolocation request
[LOCATION] Got coordinates: lat=12.9716, lng=77.5946
[LOCATION] Calling Google Geocoding API
[LOCATION] Google API response status: 200
[LOCATION] Reverse geocode SUCCESS: Bangalore, Karnataka
```

**If you see errors**:
```
[ERROR] Maps key not configured
[ERROR] API key is placeholder
[ERROR] Geocoding HTTP 403: REQUEST_DENIED
[ERROR] Geocoding status=ZERO_RESULTS
```

→ Correlate with diagnostic steps above

---

## 🧪 Frontend Testing

### Test in Browser Console

```javascript
// Test if geolocation API works
navigator.geolocation.getCurrentPosition(
  pos => {
    console.log("GPS Works!");
    console.log("Lat:", pos.coords.latitude);
    console.log("Lng:", pos.coords.longitude);
    console.log("Accuracy:", pos.coords.accuracy, "meters");
  },
  err => {
    console.error("GPS Error:", err.code, err.message);
  }
);
```

### Test Backend API Directly

```javascript
// Get your JWT token by checking localStorage:
const token = localStorage.getItem('token') 
  || sessionStorage.getItem('token');

// Test reverse geocode
fetch('http://localhost:5000/api/location/reverse-geocode', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    latitude: 12.9716,
    longitude: 77.5946
  })
})
.then(r => r.json())
.then(data => console.log('Success:', data))
.catch(err => console.error('Error:', err));
```

**Expected Success**:
```javascript
{
  success: true,
  address: "Bangalore, Karnataka 560001, India",
  latitude: 12.9716,
  longitude: 77.5946
}
```

---

## 🔧 Complete Reset Procedure

If all else fails, do a complete reset:

### 1. Delete Old Database
```bash
rm backend/database/balsuraksha.db
```

### 2. Restart Backend
```bash
cd backend
python app.py
# Wait for "Database initialized successfully"
# Ctrl+C to stop
```

### 3. Verify .env
```bash
# Make sure .env has REAL Google Maps API key
cat backend/.env | grep GOOGLE_MAPS_API_KEY
# Should show: AIzaSy... (not placeholder)
```

### 4. Start Backend Again
```bash
python app.py
```

### 5. Test Configuration
```bash
# Get JWT token, then:
curl http://localhost:5000/api/location/test-geocoding \
  -H "Authorization: Bearer TOKEN"
# Should show: ✓ Configuration OK
```

### 6. Test in Frontend
1. Login to app
2. Go to Child Registration
3. Step 2 (Parent Info)
4. Click "Update Live Location"
5. Allow location permission
6. Should see success message

---

## 📞 Getting Help

### Information to Provide

When asking for help, provide:

1. **Error message** (exact text):
   ```
   Example: "Reverse geocode failed (జియోకోడ్ విఫలమైంది)"
   ```

2. **Backend logs** (copy entire output):
   ```bash
   cd backend && python app.py & # Last 20 lines
   ```

3. **Frontend logs** (from browser console F12):
   ```
   Filter: [LOCATION]
   Paste all messages
   ```

4. **.env check**:
   ```bash
   grep GOOGLE_MAPS_API_KEY backend/.env
   # Don't share full key, just first 8 chars: AIzaSy...
   ```

5. **Test endpoint result**:
   ```bash
   curl http://localhost:5000/api/location/test-geocoding \
     -H "Authorization: Bearer TOKEN"
   # Paste JSON response
   ```

6. **Browser/Device**:
   ```
   Chrome? Firefox? Safari?
   Desktop or Mobile?
   Android or iOS?
   ```

---

## ✅ Verification Checklist

Use this to verify everything is working:

- [ ] Backend runs without errors: `python app.py`
- [ ] .env has REAL Google API key (not placeholder)
- [ ] Test endpoint shows "✓ Configuration OK"
- [ ] Browser allows location: Lock icon > Location > Allow
- [ ] Device location enabled: Settings > Location > Enabled
- [ ] Google Cloud: Billing enabled
- [ ] Google Cloud: Geocoding API enabled
- [ ] Google Cloud: API key restricted to Geocoding API
- [ ] Frontend "Update Live Location" button works
- [ ] Address field auto-fills after GPS capture
- [ ] No error messages in browser console
- [ ] No error messages in backend logs

Once all are checked ✅, system is working correctly.

---

## 📊 Performance Checklist

If system is working but slow:

- [ ] GPS accuracy good (check meters in debug)
- [ ] Network connection fast
- [ ] Google API responding quickly (check logs)
- [ ] Backend not overloaded (check CPU/RAM)
- [ ] Browser not building large cache
  - Clear browser cache: Settings > Clear Browsing Data
  - Clear local storage: F12 > Application > Clear All

---

**Last Updated**: February 25, 2026
**Purpose**: Self-service troubleshooting guide
