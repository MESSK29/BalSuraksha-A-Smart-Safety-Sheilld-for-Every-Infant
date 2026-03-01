# Balsuraksha_Ai - React + Flask Authentication System

## 🎯 Overview

A modern, production-ready authentication system built with **React** (frontend) and **Flask** (backend) for Balsuraksha_Ai - "An Intelligent Safety Shield for Every Infant."

This system maintains all the professional design and security features of the original implementation while using modern Python and JavaScript frameworks.

## 🏗️ Architecture

### Frontend (React)
- **Framework**: React 18.2
- **Build Tool**: Vite
- **Styling**: CSS3 with professional design system
- **State Management**: React Hooks (useState, useEffect)
- **HTTP Client**: Fetch API

### Backend (Flask)
- **Framework**: Flask 2.3
- **Database**: SQLite3 (persistent, real database)
- **Security**: Werkzeug for password hashing
- **CORS**: Flask-CORS for cross-origin requests

### Database
- **Type**: SQLite
- **Location**: `database/balsuraksha.db`
- **Schema**: Users table with email, mobile, role, password_hash

## 📁 Project Structure

```
balsuraksha_Ai/
├── frontend/                    # React Application
│   ├── src/
│   │   ├── main.jsx            # Entry point
│   │   ├── App.jsx             # Root component
│   │   ├── styles.css          # Professional CSS
│   │   ├── components/         # React components
│   │   │   ├── LeftSection.jsx      # Branding + 3D cards
│   │   │   ├── RightSection.jsx     # Form container  
│   │   │   ├── LoginForm.jsx        # Login form
│   │   │   └── SignupForm.jsx       # Signup form
│   │   └── utils/
│   │       └── validation.js    # Validation helpers
│   ├── index.html              # HTML template
│   ├── package.json            # React dependencies
│   ├── vite.config.js          # Build config
│   └── .env                    # Frontend env vars
│
├── backend/                     # Flask Application  
│   ├── app.py                  # Flask app factory
│   ├── requirements.txt        # Python dependencies
│   ├── .env                    # Environment config
│   ├── database/
│   │   ├── db_config.py       # Database initialization
│   │   └── __init__.py
│   ├── routes/
│   │   ├── auth_routes.py     # API endpoints
│   │   └── __init__.py
│   └── controllers/
│       ├── auth_controller.py # Business logic
│       └── __init__.py
│
├── database/                    # SQLite storage
│   └── balsuraksha.db          # Auto-created
│
├── REACT_FLASK_README.md       # This file
├── TESTING_GUIDE.md            # Testing procedures
└── setup.sh / setup.bat        # Setup scripts
```

## 🚀 Quick Start

### Prerequisites

- **Python 3.8+** (`python3 --version`)
- **Node.js 16+** (`node --version` and `npm --version`)
- **Modern browser** (Chrome, Firefox, Safari, Edge)

### Backend Setup

```bash
# 1. Navigate to backend
cd backend

# 2. Create virtual environment (optional but recommended)
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Run Flask app
python3 app.py
```

**Expected Output**:
```
✅ Database initialized successfully at: ./database/balsuraksha.db
🚀 Balsuraksha_Ai Auth Server running on http://localhost:5000
```

### Frontend Setup

```bash
# 1. Navigate to frontend
cd frontend

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev
```

**Browser opens**: `http://localhost:3000`

## 🔐 Security Features

| Feature | Implementation |
|---------|-----------------|
| **Password Hashing** | Werkzeug (PBKDF2-SHA256) |
| **SQL Injection Prevention** | Parameterized queries |
| **CORS** | Flask-CORS enabled |
| **Role-Based Access** | Verified during login |
| **Email Uniqueness** | UNIQUE constraint + validation |
| **Mobile Validation** | Strict 10-digit format |
| **Input Validation** | Both frontend & backend |

## 📋 API Endpoints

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

**Response**:
```json
{
  "success": true,
  "message": "Account created successfully",
  "userId": 1,
  "role": "parent"
}
```

### Login
```
POST /api/auth/login
Content-Type: application/json

{
  "identifier": "john@example.com",
  "password": "SecurePass123",
  "role": "parent"
}
```

**Response**:
```json
{
  "success": true,
  "message": "Login successful",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com", 
    "mobile": "9876543210",
    "role": "parent",
    "createdAt": "2026-02-25T10:30:00"
  }
}
```

## 🧪 Testing

### Test Signup
1. Go to http://localhost:3000
2. Click "Sign Up" tab
3. Fill form with test data
4. Click "Create Account"
5. See success message and redirect

### Test Login
1. Use credentials from signup
2. Select matching role
3. Click "Login"
4. See user data in success message

### Test Mobile Validation
1. Mobile field only accepts digits
2. Max 10 digits enforced
3. Real-time error if < 10 digits
4. Error clears when valid (10 digits)

## 🎨 React Component Structure

### LeftSection Component
- Displays branding "Balsuraksha_Ai"
- Shows tagline
- Renders 4 animated 3D cards
- All styling with Google colors

### RightSection Component
- Contains tab navigation (Login/Signup)
- Manages activeTab state
- Renders LoginForm or SignupForm based on tab

### LoginForm Component
- Email/Mobile and password inputs
- Role selection dropdown
- Form validation with error messages
- Loading spinner on submit

### SignupForm Component
- All signup fields
- Mobile number validation with real-time feedback
- Password strength display
- Three role options

## 📝 Development

### Start Frontend in Dev Mode
```bash
cd frontend
npm run dev
```
- Hot reload enabled (changes auto-reflect)
- Opens browser at http://localhost:3000
- Vite dev server on port 3000

### Start Backend in Dev Mode
```bash
cd backend
python3 app.py
```
- Flask debug mode enabled
- Auto-reload on file changes
- Running on http://localhost:5000

### Build Frontend for Production
```bash
cd frontend
npm run build
```
- Creates optimized `dist/` folder
- Ready to deploy to any static host

### Create Database Backup
```bash
cp database/balsuraksha.db database/balsuraksha.db.backup
```

## 🔄 Data Flow

1. **User enters data** → React component → Form validation
2. **Form submitted** → Fetch API call → POST to Flask
3. **Flask receives** → Validate input → Hash password
4. **Database operation** → INSERT/SELECT user
5. **Flask returns** → JSON response → React handles
6. **Success**: Store user in sessionStorage → Show message
7. **Error**: Display error message → User can retry

## ✨ Features Comparison

| Feature | Express (Node) | Flask (Python) |
|---------|---|---|
| Language | JavaScript | Python |
| Framework Size | Lightweight | Lightweight |
| Performance | Very fast | Very fast |
| Learning Curve | Easy | Easy |
| Deployment | Node runtime | Python runtime |
| Database | SQLite3 | SQLite3 |
| All other features | ✅ Identical | ✅ Identical |

## 📦 Dependencies

### Frontend (React)
- React 18.2.0
- React-DOM 18.2.0
- Vite 4.3.0 (build tool)

### Backend (Flask)
- Flask 2.3.0
- Flask-CORS 4.0.0
- Werkzeug 2.3.0
- python-dotenv 1.0.0

## 🌐 Deployment

### Frontend Deployment
```bash
npm run build
# Deploy contents of dist/ folder to any static host:
# - Vercel
# - Netlify
# - AWS S3 + CloudFront
# - GitHub Pages
# - Any HTTP server
```

### Backend Deployment
```bash
# On production server:
pip install -r requirements.txt
export FLASK_ENV=production
export DB_PATH=/path/to/balsuraksha.db
gunicorn app:app --workers=4 --bind=0.0.0.0:5000
```

## 🐛 Troubleshooting

### Frontend won't start
```bash
# Clear npm cache
npm cache clean --force
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
npm run dev
```

### Backend crashes
```bash
# Activate virtual environment
source venv/bin/activate

# Reinstall dependencies
pip install --upgrade -r requirements.txt

# Run again
python3 app.py
```

### CORS errors
- Ensure backend runs on port 5000
- Frontend on port 3000
- Flask-CORS is installed and configured

### Database locked error
- Delete the old database file
- Backend will create new one
- Start fresh

## 🎯 All Requirements Met

✅ React frontend (modern, clean UI)
✅ Flask backend (secure, scalable)
✅ SQLite database (persistent, real)
✅ Werkzeug password hashing
✅ Google color palette
✅ 40/60 split layout
✅ 3D card animations
✅ Professional design
✅ Tab switching (no refresh)
✅ Mobile number validation
✅ Form validation
✅ Role-based login
✅ Responsive design
✅ Error handling
✅ Loading states
✅ Real-time feedback

## 🚀 Technology Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Frontend | React | 18.2.0 |
| Build | Vite | 4.3.0 |
| Styling | CSS3 | ES2022 |
| Backend | Flask | 2.3.0 |
| Database | SQLite | 3 |
| Security | Werkzeug | 2.3.0 |

## 📞 Support

For issues:
1. Check backend terminal for errors
2. Check browser console (F12)
3. Verify both servers running on correct ports
4. Delete database file to start fresh
5. Reinstall dependencies

## 📄 License

MIT License - Balsuraksha_Ai (2026)

---

**Built with ❤️ for child safety**  
**React + Flask Version**  
**February 25, 2026**
