/**
 * Balsuraksha_Ai Authentication System
 * Frontend JavaScript - Form Handling & API Integration
 */

const API_BASE_URL = 'http://localhost:5000/api/auth';

// ============================================
// TAB SWITCHING
// ============================================

const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');
const tabIndicator = document.querySelector('.tab-indicator');

tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const tabName = btn.getAttribute('data-tab');
        
        // Remove active class from all buttons and contents
        tabBtns.forEach(b => b.classList.remove('active'));
        tabContents.forEach(c => c.classList.remove('active'));
        
        // Add active class to clicked button and corresponding content
        btn.classList.add('active');
        document.getElementById(`${tabName}-tab`).classList.add('active');
        
        // Move indicator
        if (tabName === 'login') {
            tabIndicator.classList.remove('active');
        } else {
            tabIndicator.classList.add('active');
        }
        
        // Clear error messages
        clearAllErrors();
    });
});

// ============================================
// MOBILE NUMBER VALIDATION
// ============================================

const mobileInputs = document.querySelectorAll('input[type="tel"]');

mobileInputs.forEach(input => {
    input.addEventListener('input', (e) => {
        // Allow only digits
        let value = e.target.value.replace(/\D/g, '');
        
        // Limit to 10 digits
        if (value.length > 10) {
            value = value.slice(0, 10);
        }
        
        e.target.value = value;
        
        // Real-time validation
        const fieldId = e.target.id;
        const errorId = fieldId + '-error';
        const errorSpan = document.getElementById(errorId);
        
        if (value.length > 0 && value.length < 10) {
            if (errorSpan) {
                errorSpan.textContent = `Mobile number must be exactly 10 digits (${value.length}/10)`;
                errorSpan.classList.add('show');
            }
        } else {
            if (errorSpan) {
                errorSpan.classList.remove('show');
            }
        }
    });

    // Prevent paste of non-numeric
    input.addEventListener('paste', (e) => {
        e.preventDefault();
        const pastedText = (e.clipboardData || window.clipboardData).getData('text');
        const digits = pastedText.replace(/\D/g, '').slice(0, 10);
        e.target.value = digits;
    });
});

// ============================================
// LOGIN FORM HANDLING
// ============================================

const loginForm = document.getElementById('login-form');

loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    if (!validateLoginForm()) {
        return;
    }

    const formData = new FormData(loginForm);
    const data = {
        identifier: formData.get('identifier').trim(),
        password: formData.get('password'),
        role: formData.get('role')
    };

    await submitLoginForm(data);
});

function validateLoginForm() {
    clearAllErrors();
    let isValid = true;
    
    const identifier = document.getElementById('login-identifier').value.trim();
    const password = document.getElementById('login-password').value;
    const role = document.getElementById('login-role').value;

    if (!identifier) {
        showError('login-identifier-error', 'Email or mobile number is required');
        isValid = false;
    } else if (!isValidEmailOrMobile(identifier)) {
        showError('login-identifier-error', 'Please enter a valid email or 10-digit mobile number');
        isValid = false;
    }

    if (!password) {
        showError('login-password-error', 'Password is required');
        isValid = false;
    }

    if (!role) {
        showError('login-role-error', 'Please select a role');
        isValid = false;
    }

    return isValid;
}

async function submitLoginForm(data) {
    const submitBtn = loginForm.querySelector('.submit-btn');
    const btnText = submitBtn.querySelector('.btn-text');
    const spinner = submitBtn.querySelector('.loading-spinner');
    const messageDiv = document.getElementById('login-message');

    setLoading(true, submitBtn, btnText, spinner);

    try {
        const response = await fetch(`${API_BASE_URL}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (result.success) {
            showMessage('login-message', result.message, 'success');
            
            // Store user data in sessionStorage
            sessionStorage.setItem('user', JSON.stringify(result.user));
            
            // Redirect after 2 seconds
            setTimeout(() => {
                // Example: Redirect to dashboard
                console.log('Login successful. User:', result.user);
                // window.location.href = '/dashboard';
                showMessage('login-message', 'Redirecting to dashboard...', 'success');
            }, 1500);
        } else {
            showMessage('login-message', result.message, 'error');
        }
    } catch (error) {
        console.error('Login error:', error);
        showMessage('login-message', 'Connection error. Please try again.', 'error');
    } finally {
        setLoading(false, submitBtn, btnText, spinner);
    }
}

// ============================================
// SIGNUP FORM HANDLING
// ============================================

const signupForm = document.getElementById('signup-form');

signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    if (!validateSignupForm()) {
        return;
    }

    const formData = new FormData(signupForm);
    const data = {
        fullName: formData.get('fullName').trim(),
        email: formData.get('email').trim(),
        mobile: formData.get('mobile').trim(),
        password: formData.get('password'),
        role: formData.get('role')
    };

    await submitSignupForm(data);
});

function validateSignupForm() {
    clearAllErrors();
    let isValid = true;

    // Full Name
    const fullName = document.getElementById('signup-fullname').value.trim();
    if (!fullName) {
        showError('signup-fullname-error', 'Full name is required');
        isValid = false;
    } else if (fullName.length < 3) {
        showError('signup-fullname-error', 'Full name must be at least 3 characters');
        isValid = false;
    }

    // Email
    const email = document.getElementById('signup-email').value.trim();
    if (!email) {
        showError('signup-email-error', 'Email is required');
        isValid = false;
    } else if (!isValidEmail(email)) {
        showError('signup-email-error', 'Please enter a valid email address');
        isValid = false;
    }

    // Mobile
    const mobile = document.getElementById('signup-mobile').value.trim();
    if (!mobile) {
        showError('signup-mobile-error', 'Mobile number is required');
        isValid = false;
    } else if (!/^\d{10}$/.test(mobile)) {
        showError('signup-mobile-error', 'Mobile number must be exactly 10 digits');
        isValid = false;
    }

    // Password
    const password = document.getElementById('signup-password').value;
    if (!password) {
        showError('signup-password-error', 'Password is required');
        isValid = false;
    } else if (password.length < 8) {
        showError('signup-password-error', 'Password must be at least 8 characters');
        isValid = false;
    }

    // Role
    const role = document.getElementById('signup-role').value;
    if (!role) {
        showError('signup-role-error', 'Please select a role');
        isValid = false;
    }

    return isValid;
}

async function submitSignupForm(data) {
    const submitBtn = signupForm.querySelector('.submit-btn');
    const btnText = submitBtn.querySelector('.btn-text');
    const spinner = submitBtn.querySelector('.loading-spinner');
    const messageDiv = document.getElementById('signup-message');

    setLoading(true, submitBtn, btnText, spinner);

    try {
        const response = await fetch(`${API_BASE_URL}/signup`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (result.success) {
            showMessage('signup-message', result.message + ' Redirecting to login...', 'success');
            
            // Reset form
            signupForm.reset();
            
            // Switch to login tab after 2 seconds
            setTimeout(() => {
                document.querySelector('[data-tab="login"]').click();
                showMessage('login-message', 'Account created! Please login with your credentials.', 'success');
            }, 2000);
        } else {
            showMessage('signup-message', result.message, 'error');
        }
    } catch (error) {
        console.error('Signup error:', error);
        showMessage('signup-message', 'Connection error. Please try again.', 'error');
    } finally {
        setLoading(false, submitBtn, btnText, spinner);
    }
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function isValidEmailOrMobile(value) {
    // Check if it's an email
    if (isValidEmail(value)) {
        return true;
    }
    
    // Check if it's a 10-digit mobile
    const mobileRegex = /^\d{10}$/;
    return mobileRegex.test(value.replace(/\D/g, ''));
}

function showError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.classList.add('show');
        
        // Also add error class to input field
        const fieldId = elementId.replace('-error', '');
        const field = document.getElementById(fieldId);
        if (field) {
            field.classList.add('error');
        }
    }
}

function clearAllErrors() {
    const errorElements = document.querySelectorAll('.error-message');
    errorElements.forEach(el => {
        el.classList.remove('show');
        el.textContent = '';
    });
    
    const inputElements = document.querySelectorAll('input, select');
    inputElements.forEach(el => {
        el.classList.remove('error');
    });
}

function showMessage(elementId, message, type) {
    const messageElement = document.getElementById(elementId);
    if (messageElement) {
        messageElement.textContent = message;
        messageElement.className = `form-message show ${type}`;
    }
}

function setLoading(isLoading, btn, btnText, spinner) {
    if (isLoading) {
        btn.disabled = true;
        btnText.style.display = 'none';
        spinner.style.display = 'inline-block';
    } else {
        btn.disabled = false;
        btnText.style.display = 'inline';
        spinner.style.display = 'none';
    }
}

// ============================================
// ACCESSIBILITY ENHANCEMENTS
// ============================================

// Keyboard navigation for tabs
const tabs = document.querySelectorAll('.tab-btn');
tabs.forEach((tab, index) => {
    tab.addEventListener('keydown', (e) => {
        let nextTab;
        
        if (e.key === 'ArrowRight') {
            e.preventDefault();
            nextTab = tabs[(index + 1) % tabs.length];
        } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            nextTab = tabs[(index - 1 + tabs.length) % tabs.length];
        }
        
        if (nextTab) {
            nextTab.click();
            nextTab.focus();
        }
    });
});

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('Balsuraksha_Ai Authentication System Loaded');
    
    // Check if user is already logged in
    const user = sessionStorage.getItem('user');
    if (user) {
        console.log('User already logged in:', JSON.parse(user));
        // Optionally redirect to dashboard
    }
});
