# Balsuraksha_Ai - Professional Authentication System

## 🛡️ Overview

A production-ready, full-stack authentication system for **Balsuraksha_Ai** - An Intelligent Safety Shield for Every Infant. This system provides secure user registration and login with role-based access control.

## 📋 Project Structure

```
balsuraksha_Ai/
├── frontend/                    # Frontend Pure HTML/CSS/JavaScript
│   ├── index.html              # Main authentication page
│   ├── styles.css              # Professional Google-themed styles
│   └── script.js               # Client-side form handling & API integration
│
├── backend/                     # Node.js + Express API Server
│   ├── server.js               # Express server entry point
│   ├── package.json            # Backend dependencies
│   ├── .env                    # Environment variables
│   ├── database/
│   │   └── init.js            # SQLite database initialization
│   ├── routes/
│   │   └── auth.js            # Authentication routes
│   └── controllers/
│       └── authController.js   # Business logic for auth
│
├── database/                    # SQLite Database
│   └── balsuraksha.db          # SQLite database file (auto-created)
│
└── README.md                    # This file
```

## 🎨 Design Highlights

### Google Color Palette
- **Primary Blue**: #4285F4
- **Green**: #34A853
- **Yellow Accent**: #FBBC05
- **Red (Alerts)**: #EA4335
- **Background Light**: #F8F9FA
- **Dark Text**: #202124

### Layout
- **40% Left Section**: Branding, tagline, and animated 3D cards
- **60% Right Section**: Professional authentication form with tabs

### Features
- ✨ Smooth 3D card animations with floating effects
- 🎯 Tab switching between Login and Signup (no page refresh)
- 📱 Real-time mobile number validation (10 digits only)
- 🔐 Secure password hashing with bcrypt
- 🗄️ SQLite database with prepared statements
- 🎪 Glassmorphic card design with Material Design principles
- 📱 Fully responsive (Mobile, Tablet, Desktop)
- ♿ Accessible design with proper contrast and keyboard navigation

## 🔐 Security Features

1. **Password Hashing**: bcryptjs (salted hashing, 10 rounds)
2. **SQL Injection Prevention**: Prepared statements in all queries
3. **Input Validation**: Server-side and client-side validation
4. **Email Uniqueness**: Duplicate email prevention
5. **Role-Based Access**: Login with role verification
6. **CORS**: Enabled for cross-origin requests

## 📋 Database Schema

### Users Table
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  mobile TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('anganwadi_worker', 'parent', 'supervisor')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)
```

## 👥 User Roles

1. **Anganwadi Worker** - Frontend/field worker managing child data
2. **Parent** - Guardian with access to child information
3. **Supervisor** - Administrative oversight and reporting

## 🚀 Getting Started

### Prerequisites

- **Node.js** 16+ (for backend)
- **npm** or **yarn** package manager
- **Modern web browser** (Chrome, Firefox, Safari, Edge)

### Backend Setup

1. **Navigate to backend directory**:
   ```bash
   cd backend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Create/Update .env file**:
   ```
   PORT=5000
   NODE_ENV=development
   DB_PATH=../database/balsuraksha.db
   JWT_SECRET=your_super_secret_jwt_key_change_in_production
   ```

4. **Start the backend server**:
   ```bash
   npm start
   # or for development with auto-reload:
   npm run dev
   ```

   Expected output:
   ```
   ✅ Database initialized successfully at: ../database/balsuraksha.db
   🚀 Balsuraksha_Ai Auth Server running on http://localhost:5000
   ```

### Frontend Setup

1. **Navigate to frontend directory**:
   ```bash
   cd frontend
   ```

2. **Option A: Open directly in browser**
   - Open `frontend/index.html` directly in your web browser

3. **Option B: Use a simple HTTP server**
   ```bash
   # Python 3
   python -m http.server 8000
   
   # Or Node.js http-server (install globally first)
   npx http-server -p 8000
   ```

   Then open: http://localhost:8000

## 📡 API Endpoints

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

**Response (Success)**:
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

**Response (Success)**:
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
    "createdAt": "2026-02-25T10:30:00.000Z"
  }
}
```

## ✅ Testing

### Test Signup
1. Open frontend in browser: http://localhost:8000
2. Click "Sign Up" tab
3. Fill in form:
   - Full Name: "Test User"
   - Email: "test@example.com"
   - Mobile: "9876543210"
   - Password: "TestPass123"
   - Role: "Parent"
4. Click "Create Account"
5. Should see success message and redirect to login

### Test Login
1. Fill in login form:
   - Email/Mobile: "test@example.com" or "9876543210"
   - Password: "TestPass123"
   - Role: "Parent"
2. Click "Login"
3. Should see success message with user data

### Test Mobile Number Validation
1. In signup form, mobile number field will:
   - Only accept digits
   - Limit to 10 digits
   - Show real-time error if < 10 digits
   - Clear error when valid

### Test Password Requirements
- Password must be minimum 8 characters
- Shows error message if too short

## 🐛 Troubleshooting

### Backend won't start
```
Error: Cannot find module 'express'
```
**Solution**: Install dependencies
```bash
cd backend
npm install
```

### Database errors
```
ENOENT: no such file or directory
```
**Solution**: Backend creates database automatically. Ensure `/database` folder exists:
```bash
mkdir database  # (if needed)
npm start      # This will create balsuraksha.db
```

### CORS errors in browser console
```
Access to XMLHttpRequest blocked by CORS policy
```
**Solution**: Ensure backend is running on port 5000 and CORS is enabled

### Mobile number showing error after 10 digits
**Expected behavior** - Frontend only allows 10 digits. If error persists:
- Clear browser cache
- Reload page
- Check console for JavaScript errors

## 📋 Data Sample

### Sample Test Data
Once backend is running, you can create test users:

**Test Parent Account**:
- Name: Priya Singh
- Email: priya.singh@gmail.com
- Mobile: 9876543210
- Password: SecurePass123
- Role: Parent

**Test Anganwadi Worker Account**:
- Name: Deepa Kumar
- Email: deepa.kumar@gmail.com
- Mobile: 9876543211
- Password: WorkerPass123
- Role: Anganwadi Worker

## 🔒 Security Best Practices

1. **Change JWT Secret**: Update `JWT_SECRET` in `.env` for production
2. **HTTPS Only**: Use HTTPS in production
3. **Environment Variables**: Never commit `.env` to version control
4. **Password Hashing**: All passwords are bcrypt hashed (10 rounds)
5. **Input Validation**: Both client-side and server-side validation
6. **Email Uniqueness**: Prevents duplicate account creation
7. **Mobile Validation**: Strict 10-digit format validation

## 📱 Responsive Breakpoints

- **Desktop**: 1025px+
- **Tablet**: 768px - 1024px
- **Mobile**: Below 768px
- **Small Mobile**: Below 480px

## 🎯 Form Validation

### Client-Side
- Real-time validation with immediate feedback
- Mobile number: Only digits, max 10
- Password: Minimum 8 characters
- Email: Valid email format
- Role: Required selection

### Server-Side
- All inputs validated on backend
- SQL prepared statements prevent injection
- Email uniqueness checked
- Password length enforced
- Role validation against allowed values

## 📝 Performance Optimizations

- ✨ Minimal CSS animations (GPU accelerated)
- 📦 No external dependencies in frontend (pure JS)
- 🚀 Efficient database queries with indexes
- 💾 Session storage for user data (no reload needed)

## 🌐 Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 📄 License

MIT License - Balsuraksha_Ai (2026)

## 👨‍💻 Development

### For Development Mode (Backend)
```bash
cd backend
npm run dev  # Auto-restarts on file changes with --watch
```

### Adding New Features

1. **New API Endpoint**:
   - Add route in `/backend/routes/auth.js`
   - Add controller logic in `/backend/controllers/authController.js`

2. **Database Migration**:
   - Modify schema in `/backend/database/init.js`
   - Add prepared statement queries

3. **Frontend Updates**:
   - Modify HTML in `/frontend/index.html`
   - Add CSS in `/frontend/styles.css`
   - Add logic in `/frontend/script.js`

## 🤝 Support

For issues or questions:
1. Check logs in terminal
2. Verify backend is running on port 5000
3. Clear browser cache
4. Check browser console for errors (F12)

## 📅 Version

**Version**: 1.0.0
**Release Date**: February 25, 2026
**Maintained by**: Balsuraksha_Ai Team

---

**Built with ❤️ for child safety**
