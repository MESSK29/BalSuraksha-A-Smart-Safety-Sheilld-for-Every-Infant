# Balsuraksha_Ai - Comprehensive Testing Guide

**Last Updated**: February 25, 2026  
**Version**: 1.0.0  
**Test Environment**: Windows/Linux/Mac

---

## 📋 Pre-Testing Checklist

- [ ] Node.js 16+ installed (`node -v` to verify)
- [ ] npm installed (`npm -v` to verify)
- [ ] Modern web browser installed (Chrome/Firefox/Safari/Edge)
- [ ] Port 5000 is available (backend)
- [ ] Port 8000 is available (frontend) - or suitable alternative

---

## 🚀 STEP 1: Start Backend Server

### Windows
```batch
cd backend
npm install
npm start
```

### macOS/Linux
```bash
cd backend
npm install
npm start
```

### Expected Output
```
✅ Database initialized successfully at: .../database/balsuraksha.db
🚀 Balsuraksha_Ai Auth Server running on http://localhost:5000
```

**Troubleshooting**:
- If port 5000 is in use, change `PORT` in `backend/.env`
- If npm install fails, delete `node_modules` and try again
- Delete `database/balsuraksha.db` if it's corrupted

---

## 🚀 STEP 2: Start Frontend Server

### Option A: Direct HTML (Simplest)
1. Open `frontend/index.html` directly in your browser
2. You'll see the authentication page
3. You can still test signup, but login will fail without backend
   - Backend must be running on port 5000

### Option B: Python HTTP Server
```bash
cd frontend
python -m http.server 8000
```
Then open: **http://localhost:8000**

### Option C: Node.js http-server
```bash
cd frontend
npx http-server -p 8000
```
Then open: **http://localhost:8000**

---

## ✅ VISUAL VERIFICATION

When you open the frontend, verify:

### ✓ Layout (40/60 Split)
- [ ] **Left side (40%)**: Blue-green gradient background
- [ ] **Title**: "Balsuraksha_Ai" in white
- [ ] **Tagline**: "An Intelligent Safety Shield for Every Infant"
- [ ] **Cards**: 4 animated cards floating with 3D effects (👶📊🛡️📱)

### ✓ Right Section
- [ ] **White Card**: Professional authentication card
- [ ] **Tabs**: "Login" and "Sign Up" tabs with indicator bar
- [ ] **Forms**: Clean, modern form design with rounded inputs
- [ ] **Buttons**: Google blue gradient buttons

### ✓ Color Palette (Google Colors)
- [ ] Primary Blue (#4285F4) - visible on cards and buttons
- [ ] Green (#34A853) - part of left gradient
- [ ] Text colors are readable and professional
- [ ] No neon or overly bright colors

### ✓ Responsiveness
Resize browser window:
- [ ] **Desktop**: 40/60 split layout visible
- [ ] **Tablet (768px)**: Layout adapts gracefully
- [ ] **Mobile**: Stacks vertically with proper spacing

---

## 🧪 FUNCTIONAL TESTING

### TEST 1: Tab Switching (No Signup Yet)

**Steps**:
1. Load frontend
2. Click "Sign Up" tab
3. Verify form switches smoothly (no page refresh)
4. Click "Login" tab
5. Verify back to login form

**Expected**:
- ✅ Smooth animation between tabs
- ✅ Indicator bar moves smoothly
- ✅ New form appears with fade-in effect
- ✅ Previous form disappears

**Issues**:
- ⚠️ If no animation, check styles.css is loaded (`F12 → Network tab`)
- ⚠️ If tabs don't work, check script.js errors (`F12 → Console`)

---

### TEST 2: Mobile Number Field Validation

**Steps**:
1. Click "Sign Up" tab
2. Click on Mobile Number field
3. Try typing letters → **Should not appear** (only digits accepted)
4. Type exactly 10 digits (e.g., 9876543210)
   - **No error message** should show
5. Type an 11th digit → **Should not appear** (maxlength=10)
6. Delete 1 digit (now 9 digits)
   - **Error message should appear**: "Mobile number must be exactly 10 digits (9/10)"
7. Type 1 digit to complete 10
   - **Error message should disappear**

**Expected Behaviors**:
```
✅ Only digits accepted (no letters, special chars)
✅ Max 10 digits enforced
✅ Real-time error display
✅ Automatic error clearing when valid
✅ Helper text shows validation rule
```

**Test Data**:
- Valid: `9876543210` (no error)
- Too Short: `987654321` (9 digits - shows error)
- Too Long: `98765432101` (11 digits - gets cut to 10)
- Non-numeric: `98765432a0` (letter - filtered to `9876543210`)

**Common Issues**:
- ⚠️ Accepting letters? Check `inputmode="numeric"` in HTML
- ⚠️ Not filtering? Check script.js addEventListener for 'input' event
- ⚠️ Error not clearing? Check `classList.remove('show')`

---

### TEST 3: Form Validation (Signup)

**Steps - Empty Form**:
1. Click "Sign Up" tab
2. Click "Create Account" button WITHOUT filling any fields
3. Should see error messages below each field

**Expected Errors**:
- [ ] "Full name is required"
- [ ] "Email is required"
- [ ] "Mobile number is required"
- [ ] "Password is required"
- [ ] "Please select a role"

**Steps - Invalid Email**:
1. Enter: `notanemail`
2. Expected error: "Please enter a valid email address"

**Steps - Invalid Mobile (too short)**:
1. Enter: `987654321` (9 digits)
2. Expected error: "Mobile number must be exactly 10 digits"

**Steps - Invalid Password (too short)**:
1. Enter: `Pass12` (6 characters)
2. Expected error: "Password must be at least 8 characters"

**Error Styling**:
- [ ] Error text is red (#EA4335)
- [ ] Input field has red border
- [ ] Error message visible below field

---

### TEST 4: Successful Signup

**Test User 1: Parent**
```
Full Name: Priya Sharma
Email: priya.sharma@example.com
Mobile: 9876543210
Password: SecurePass123
Role: Parent
```

**Steps**:
1. Fill all fields carefully
2. Click "Create Account"
3. **Observe**:
   - Loading spinner appears on button
   - Button becomes disabled
   - Text disappears during loading

4. **Expected Success**:
   - [ ] Green success message: "Account created successfully"
   - [ ] Form clears
   - [ ] Auto-switches to Login tab after 2 seconds
   - [ ] Login message: "Account created! Please login..."

**If Signup Fails**:
- Check backend console for error message
- If "Email already registered" - use different email
- If "Mobile already registered" - use different mobile

---

### TEST 5: Duplicate Email Prevention

**Test**:
1. Try signing up with same email as TEST 4
2. Expected: Error message "Email already registered"

**Validation**: ✅ Database provides UNIQUE constraint

---

### TEST 6: Successful Login

**Test User from TEST 4**:
```
Email: priya.sharma@example.com
Password: SecurePass123
Role: Parent
```

**Steps**:
1. You should be on Login tab after signup
2. Enter email: `priya.sharma@example.com`
3. Enter password: `SecurePass123`
4. Select role: `Parent`
5. Click "Login"

**Expected**:
- [ ] Loading spinner shows on button
- [ ] Green success message appears
- [ ] Message shows: "Login successful"
- [ ] User data is logged to console

**In Developer Console** (`F12 → Console`):
```javascript
// Should see output:
Login successful. User: {
  id: 1,
  name: "Priya Sharma",
  email: "priya.sharma@example.com",
  mobile: "9876543210",
  role: "parent",
  createdAt: "2026-02-25T..."
}
```

**Check SessionStorage**:
```javascript
// In Console, type:
JSON.parse(sessionStorage.getItem('user'))
// Should return user object above
```

---

### TEST 7: Login with Mobile Number

**Steps**:
1. Go to Login tab
2. Enter mobile: `9876543210` (instead of email)
3. Enter password: `SecurePass123`
4. Select role: `Parent`
5. Click "Login"

**Expected**:
- [ ] Login succeeds
- [ ] Mobile number works as identifier
- [ ] Same user data returned

**Why Test This**: Requirement is "Email / Mobile Number" for login

---

### TEST 8: Incorrect Password

**Steps**:
1. Email: `priya.sharma@example.com`
2. Password: `WrongPassword` (incorrect)
3. Role: `Parent`
4. Click "Login"

**Expected**:
- [ ] Red error message: "Invalid password"
- [ ] User stays on login form
- [ ] No redirect occurs

---

### TEST 9: Role Mismatch

**Steps**:
1. Signup user as **Parent** (as in TEST 4)
2. Try logging in as **Anganwadi Worker** with same credentials
3. Expected: "Invalid email/mobile or role mismatch"

**Why Test This**: Role-based access control requirement

---

### TEST 10: Invalid Role in Signup

**Steps**:
1. Click "Sign Up"
2. Fill all fields
3. Don't select a role (leave dropdown at "--Select Role--")
4. Click "Create Account"

**Expected**: "Please select a role" error

---

### TEST 11: Button Loading States

**Test** (for any form submission):
1. Submit form
2. **During request** (< 1 second):
   - [ ] Button text disappears
   - [ ] Spinner appears (rotating circle)
   - [ ] Button is disabled (can't click again)

3. **After response**:
   - [ ] Spinner disappears
   - [ ] Button text reappears
   - [ ] Button is enabled again

---

### TEST 12: Different User Roles

Create test users for each role:

**Test User 2: Anganwadi Worker**
```
Full Name: Deepa Kumar
Email: deepa.kumar@example.com
Mobile: 9876543211
Password: WorkerPass123
Role: Anganwadi Worker
```

**Test User 3: Supervisor**
```
Full Name: Rajesh Singh
Email: rajesh.singh@example.com
Mobile: 9876543212
Password: SupervisorPass123
Role: Supervisor
```

**Test**:
1. Signup each user
2. Login with each user
3. Verify different roles are stored correctly
4. Try logging in with wrong role (should fail)

---

## 🎨 DESIGN & UX VERIFICATION

### Animation Testing

**3D Cards on Left Side**:
- [ ] Cards float up and down smoothly
- [ ] Cards appear to rotate slightly in 3D
- [ ] No glitching or jumping
- [ ] All 4 cards animate continuously
- [ ] Animations are smooth (not choppy)

**Tab Switching**:
- [ ] Indicator bar slides smoothly
- [ ] Form fades in/out smoothly
- [ ] No page flicker

**Button Hover**:
- [ ] Buttons change shade on hover
- [ ] Shadow increases on hover
- [ ] Smooth transition (not instant)

**Responsive Animation Alert**:
> If you open DevTools and go to "Rendering" → "Reduce motion", animations should significantly reduce for accessibility

---

### Contrast & Readability

- [ ] Dark text on light background (good contrast)
- [ ] All text is readable
- [ ] Error messages are clearly visible (red)
- [ ] Success messages are clearly visible (green)
- [ ] Form labels are properly styled and aligned

---

### Form UX

- [ ] Input fields have rounded corners
- [ ] Focus state shows blue outline
- [ ] Placeholder text is visible
- [ ] Labels positioned above inputs
- [ ] Form has proper spacing between fields
- [ ] Submit buttons are large and obvious

---

## 🐛 DEBUGGING GUIDE

### Frontend Issues

**Check Console** (`F12 → Console`):
```javascript
// Should show no red errors
// Should show: "Balsuraksha_Ai Authentication System Loaded"
```

**Check Network** (`F12 → Network`):
1. Open network tab before signup/login
2. Look for POST request to `/api/auth/signup` or `/api/auth/login`
3. Status should be `200` for success
4. Response should be valid JSON

**Check Styles Loaded** (`F12 → Network → Filter "css"`):
- [ ] styles.css loaded successfully
- [ ] Status 200 (not 404)

---

### Backend Issues

**Check Backend Terminal**:
- [ ] No red error messages
- [ ] Server shows "running on http://localhost:5000"

**Test API Directly** (using curl or Postman):
```bash
# Health check
curl http://localhost:5000/api/health

# Signup
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Test User",
    "email": "test@example.com",
    "mobile": "9876543210",
    "password": "TestPass123",
    "role": "parent"
  }'
```

**Expected Response**:
```json
{
  "success": true,
  "message": "Account created successfully",
  "userId": 1,
  "role": "parent"
}
```

---

### Database Issues

**Check Database File**:
```bash
# Navigate to database folder
cd database
ls -la  # or 'dir' on Windows
```

Should see: `balsuraksha.db` file

**Check Database Contents** (using SQLite CLI):
```bash
sqlite3 balsuraksha.db
sqlite> SELECT * FROM users;
sqlite> .tables
```

---

## 📊 PERFORMANCE TESTING

### Load Time

**Frontend**:
1. Open DevTools (`F12 → Performance`)
2. Reload page
3. Check metrics:
   - [ ] FCP (First Contentful Paint) < 2 seconds
   - [ ] LCP (Largest Contentful Paint) < 3 seconds

**Backend Response**:
1. Login with valid credentials
2. Check Network tab response time
3. Should be < 200ms (usually < 100ms)

---

## 🔒 SECURITY VERIFICATION

### Password Hashing

**Database Inspection**:
```bash
sqlite3 database/balsuraksha.db
sqlite> SELECT email, password_hash FROM users;
```

Expected: Long hash (bcryptjs format: $2a$10$...)
- NOT: Plain text password

### SQL Injection Prevention

**Try SQL Injection**:
1. Email field: `test@example.com' OR '1'='1`
2. Password field: `password' OR '1'='1`
3. Expected: Login fails with "Invalid credentials"
4. Not: Logs in without password

### Session Storage

**Check Console**:
```javascript
sessionStorage.getItem('user')
```
Should return encrypted user object (only after successful login)

---

## ✨ COMPLETE TEST CHECKLIST

- [ ] **Visual Design**: Google colors, professional layout, animations smooth
- [ ] **Layout**: 40/60 split on desktop, responsive on mobile
- [ ] **Mobile Validation**: Accepts only digits, max 10, shows real-time errors
- [ ] **Form Validation**: All fields validated, error messages shown
- [ ] **Signup**: New user can create account, data saved to SQLite
- [ ] **Login**: User can login with email OR mobile + password
- [ ] **Roles**: User assigned role, login requires matching role
- [ ] **Duplicate Prevention**: Can't signup with same email twice
- [ ] **Security**: Passwords hashed, SQL injection prevented
- [ ] **Loading States**: Loading spinner shows during requests
- [ ] **Tab Switching**: Smooth transition between Login/Signup
- [ ] **Error Handling**: Appropriate error messages for each case
- [ ] **Success Feedback**: Green messages on success
- [ ] **Session Management**: User data stored in sessionStorage
- [ ] **Responsive**: Works on desktop, tablet, mobile
- [ ] **Accessibility**: Keyboard navigation works, good contrast
- [ ] **API Integration**: Frontend properly communicates with backend
- [ ] **Database**: SQLite properly stores and retrieves user data

---

## 📝 TEST RESULT SUMMARY

After completing all tests above, record results:

```
Frontend Visual Design: PASS / FAIL
Mobile Number Validation: PASS / FAIL
Form Validation: PASS / FAIL
Signup Flow: PASS / FAIL
Login Flow: PASS / FAIL
Role-Based Login: PASS / FAIL
Duplicate Prevention: PASS / FAIL
Security Features: PASS / FAIL
Loading States: PASS / FAIL
Responsiveness: PASS / FAIL
Error Handling: PASS / FAIL
Database Storage: PASS / FAIL
API Integration: PASS / FAIL
Accessibility: PASS / FAIL
```

---

## 🎯 SIGN-OFF

If all items check ✅ PASS, the system is **PRODUCTION-READY**.

**System Status**: [  ] Ready for Deployment

**Tested By**: _________________  
**Date**: _________________  
**Notes**: _________________

---

## 📞 GETTING HELP

If any test fails:
1. Check the corresponding section in SETUP_GUIDE.md
2. Review error messages in browser console (F12)
3. Check backend terminal for error logs
4. Verify both frontend and backend are running
5. Try clearing browser cache and reloading

---

**Created**: February 25, 2026
**Test Environment**: Production-like setup with real database and server
