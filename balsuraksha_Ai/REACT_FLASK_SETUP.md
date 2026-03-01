# Balsuraksha_Ai - React + Flask Authentication System

## 🎯 Quick Start (React + Flask)

### System Architecture
```
Frontend (React + Vite)  ←→  Backend (Flask)  ←→  Database (SQLite)
Port 3000/5173           Port 5000            ../database/balsuraksha.db
```

---

## 📋 Prerequisites

**Required:**
- Python 3.8+ (`python --version`)
- Node.js 16+ (`node --version`)
- npm (`npm --version`)
- Git

**Check Installation:**
```bash
python --version
node --version
npm --version
```

---

## 🚀 STEP 1: Setup Backend (Flask)

### 1.1 Install Python Dependencies

```bash
cd backend
pip install -r requirements.txt
```

**If you get an error, try:**
```bash
pip install Flask==2.3.0 Flask-CORS==4.0.0 python-dotenv==1.0.0 Werkzeug==2.3.0
```

### 1.2 Verify Backend Setup

```bash
# Test if Flask app can be imported
python test_import.py
```

Expected output:
```
✅ Successfully imported create_app
✅ Database initialized successfully at: ./database/balsuraksha.db
✅ Successfully created Flask app
```

---

## 🚀 STEP 2: Setup Frontend (React)

### 2.1 Install Node Dependencies

```bash
cd frontend
npm install
```

This installs React, Vite, and all necessary dependencies.

### 2.2 Verify Frontend Setup

```bash
# Check if all dependencies installed
npm list | head -20
```

---

## ▶️ STEP 3: Run the System

### Terminal 1: Start Flask Backend

```bash
cd backend
python app.py
```

Expected output:
```
✅ Database initialized successfully at: ./database/balsuraksha.db
🚀 Balsuraksha_Ai Auth Server running on http://localhost:5000
```

### Terminal 2: Start React Frontend Dev Server

```bash
cd frontend
npm run dev
```

Expected output:
```
VITE v4.x.x ready in xxxms

➜  Local:   http://localhost:5173/
➜  press h to show help
```

### Open Browser

Navigate to: **http://localhost:5173** or **http://localhost:3000**

---

## ✅ Test the Authentication System

### Test 1: Verify Backend is Running

```bash
# Open another terminal and test the health endpoint
curl http://localhost:5000/api/health
```

Expected response:
```json
{
  "status": "Server is running",
  "timestamp": "2026-02-25T..."
}
```

### Test 2: Sign Up a New User

1. Open frontend in browser
2. Click "Sign Up" tab
3. Fill in form:
   ```
   Full Name: Test User
   Email: test@example.com
   Mobile: 9876543210
   Password: TestPass123
   Role: Parent
   ```
4. Click "Create Account"
5. Should see: "Account created successfully"

### Test 3: Login

1. Click "Login" tab
2. Enter:
   ```
   Email/Mobile: test@example.com
   Password: TestPass123
   Role: Parent
   ```
3. Click "Login"
4. Should see: "Login successful"

### Test 4: Mobile Number Validation

1. In Signup, mobile number field:
   - Type letters → Gets filtered to digits only
   - Type 11 digits → Gets cut to 10
   - Type 9 digits → Shows error "9/10"
   - Type 10 digits → Error clears

---

## 🛠️ Troubleshooting

### Backend Issues

**Error: `ModuleNotFoundError: No module named 'flask'`**
```bash
pip install -r requirements.txt
```

**Error: `Address already in use`**
```bash
# Change PORT in backend/.env
PORT=5001
```

**Error: Database connection failed**
```bash
# Ensure database folder exists
mkdir database
python app.py  # This creates balsuraksha.db
```

**Error: CORS error in browser console**
- Verify Flask backend is running on port 5000
- Check frontend is trying to connect to correct URL

### Frontend Issues

**Error: `npm: command not found`**
- Install Node.js from https://nodejs.org/

**Error: Vite port already in use**
```bash
cd frontend
npm run dev -- --port 3000
```

**Blank page in browser**
- Check browser console for errors (F12)
- Verify React components loaded
- Check network requests to API

---

## 📝 API Endpoints

All API endpoints are available at `http://localhost:5000/api/`

### Health Check
```
GET /api/health
```

### Signup
```
POST /api/auth/signup
Content-Type: application/json

{
  "fullName": "John Doe",
  "email": "john@example.com",
  "mobile": "9876543210",
  "password": "SecurePass123",
  "role": "parent"
}
```

### Login
```
POST /api/auth/login
Content-Type: application/json

{
  "identifier": "john@example.com",  // or mobile number
  "password": "SecurePass123",
  "role": "parent"
}
```

---

## 📂 Project Structure (React + Flask)

```
balsuraksha_Ai/
├── frontend/                    # React + Vite
│   ├── src/
│   │   ├── main.jsx            # React entry point
│   │   ├── App.jsx             # Main React component
│   │   ├── styles.css          # Global styles
│   │   ├── components/
│   │   │   ├── LeftSection.jsx      # Branding + 3D cards
│   │   │   ├── RightSection.jsx     # Auth tabs
│   │   │   ├── LoginForm.jsx        # Login form
│   │   │   └── SignupForm.jsx       # Signup form
│   │   └── utils/
│   │       └── validation.js    # Form validation
│   ├── index.html              # HTML root
│   ├── package.json            # Dependencies
│   ├── vite.config.js          # Vite config
│   └── public/                 # Static files
│
├── backend/                    # Flask
│   ├── app.py                 # Flask main app
│   ├── requirements.txt        # Python dependencies
│   ├── .env                   # Environment config
│   ├── database/
│   │   ├── db_config.py       # SQLite setup
│   │   └── __init__.py
│   ├── routes/
│   │   ├── auth_routes.py     # Auth endpoints
│   │   └── __init__.py
│   ├── controllers/
│   │   ├── auth_controller.py # Business logic
│   │   └── __init__.py
│   └── test_import.py         # Test script
│
├── database/
│   └── balsuraksha.db         # SQLite database (auto-created)
│
└── README.md
```

---

## 🔐 Security Features (React + Flask)

| Feature | Implementation |
|---------|-----------------|
| Password Hashing | Werkzeug pbkdf2:sha256 |
| SQL Injection Prevention | Prepared statements |
| CORS | Enabled via Flask-CORS |
| Input Validation | Both client & server |
| Mobile Format | Strict 10-digit validation |
| Email Uniqueness | Database UNIQUE constraint |

---

## 📊 Development Workflow

### Auto-reload Development

**Backend (Flask):**
```bash
# Modify this in backend/.env or backend/app.py
FLASK_ENV=development
```

**Frontend (React/Vite):**
- Automatically reloads on file changes
- Hot Module Replacement (HMR) enabled

### Making API Requests from React

Example in React component:
```javascript
const response = await fetch('http://localhost:5000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(formData)
})
```

---

## 📦 Building for Production

### Build Frontend
```bash
cd frontend
npm run build
# Creates dist/ folder with optimized assets
```

### Production Backend Deployment
```bash
cd backend
# Set environment variables
export FLASK_ENV=production
# Run with production server (Gunicorn)
pip install gunicorn
gunicorn app:create_app()
```

---

## 🧪 Testing

### Run Backend Tests
```bash
cd backend
python test_import.py  # Verify setup
```

### Manual API Testing
```bash
# Test signup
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

---

## 📱 Supported Roles

1. **Anganwadi Worker** - Field worker
2. **Parent** - Guardian
3. **Supervisor** - Administrative

---

## 🎯 Features Implemented

### Frontend (React + Vite)
- ✅ 40/60 split layout (responsive)
- ✅ Google color palette theme
- ✅ 3D animated cards (CSS transforms)
- ✅ Smooth tab switching
- ✅ Real-time form validation
- ✅ Mobile number validation (10 digits)
- ✅ Loading spinners
- ✅ Error/Success messages
- ✅ Built with React Hooks (useState)

### Backend (Flask)
- ✅ RESTful API with Blueprints
- ✅ Signup endpoint with validation
- ✅ Login endpoint with role verification
- ✅ Password hashing (Werkzeug)
- ✅ Prepared statements (SQL safety)
- ✅ CORS enabled
- ✅ Error handling
- ✅ SQLite database integration

### Database (SQLite)
- ✅ Users table with all required fields
- ✅ Email uniqueness constraint
- ✅ Mobile validation
- ✅ Role hierarchy (3 roles)
- ✅ Timestamps (created_at, updated_at)

---

## 🚀 Next Steps

1. **Customize Design** - Edit `frontend/src/styles.css`
2. **Add Features** - Create new React components for dashboard
3. **Deploy** - Follow production deployment guides
4. **Add Tests** - Set up pytest for backend tests
5. **Database Backup** - Regular backups of SQLite

---

## 📞 Support

For issues:
1. Check browser console (F12) for JavaScript errors
2. Check terminal for Flask errors
3. Verify ports 5000 (backend) and 5173 (frontend) are available
4. Ensure both backend and frontend are running

---

## 🎓 Technology Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Frontend | React | 18.2.0 |
| Build Tool | Vite | 4.3.0 |
| Styling | CSS3 | Latest |
| Backend | Flask | 2.3.0 |
| CORS | Flask-CORS | 4.0.0 |
| Database | SQLite | 3 |
| Security | Werkzeug | 2.3.0 |

---

**Version: 1.0.0 | Released: February 25, 2026**

Built with React + Flask for production-ready authentication.
