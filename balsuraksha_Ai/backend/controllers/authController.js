import bcrypt from 'bcryptjs';
import { getDatabase } from '../database/init.js';

const VALID_ROLES = ['anganwadi_worker', 'parent', 'supervisor'];

/**
 * Signup Controller
 * Validates input, checks for duplicates, hashes password, and creates user
 */
export async function signup(req, res) {
  try {
    const { fullName, email, mobile, password, role } = req.body;

    // Validation
    if (!fullName || !email || !mobile || !password || !role) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email format'
      });
    }

    // Validate mobile (exactly 10 digits)
    const mobileRegex = /^\d{10}$/;
    if (!mobileRegex.test(mobile.replace(/\D/g, ''))) {
      return res.status(400).json({
        success: false,
        message: 'Mobile number must be exactly 10 digits'
      });
    }

    // Validate password length
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters'
      });
    }

    // Validate role
    if (!VALID_ROLES.includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role selected'
      });
    }

    const db = await getDatabase();

    // Check if email already exists
    const existingUser = await new Promise((resolve, reject) => {
      db.get('SELECT id FROM users WHERE email = ?', [email], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email already registered'
      });
    }

    // Check if mobile already exists
    const existingMobile = await new Promise((resolve, reject) => {
      db.get('SELECT id FROM users WHERE mobile = ?', [mobile], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    if (existingMobile) {
      return res.status(409).json({
        success: false,
        message: 'Mobile number already registered'
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Insert user
    const insertResult = await new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO users (full_name, email, mobile, password_hash, role) VALUES (?, ?, ?, ?, ?)',
        [fullName, email, mobile, passwordHash, role],
        function(err) {
          if (err) reject(err);
          else resolve({ id: this.lastID });
        }
      );
    });

    return res.status(201).json({
      success: true,
      message: 'Account created successfully',
      userId: insertResult.id,
      role: role
    });

  } catch (error) {
    console.error('Signup error:', error);
    return res.status(500).json({
      success: false,
      message: 'Signup failed. Please try again.'
    });
  }
}

/**
 * Login Controller
 * Authenticates user via email/mobile and password
 */
export async function login(req, res) {
  try {
    const { identifier, password, role } = req.body;

    // Validation
    if (!identifier || !password || !role) {
      return res.status(400).json({
        success: false,
        message: 'Email/Mobile, password, and role are required'
      });
    }

    // Validate role
    if (!VALID_ROLES.includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role'
      });
    }

    const db = await getDatabase();

    // Find user by email or mobile
    const user = await new Promise((resolve, reject) => {
      const query = 'SELECT * FROM users WHERE (email = ? OR mobile = ?) AND role = ?';
      db.get(query, [identifier, identifier, role], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email/mobile or role mismatch'
      });
    }

    // Verify password
    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid password'
      });
    }

    // Successful login
    return res.status(200).json({
      success: true,
      message: 'Login successful',
      user: {
        id: user.id,
        name: user.full_name,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        createdAt: user.created_at
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      success: false,
      message: 'Login failed. Please try again.'
    });
  }
}
