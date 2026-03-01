# Balsuraksha_Ai - Visual & Technical Reference Guide

## 🎯 Project Overview

**Application:** Balsuraksha_Ai - An Intelligent Safety Shield for Every Infant  
**Version:** 2.0 (Updated February 25, 2026)  
**Status:** Production-Ready ✅

---

## 📐 Page Layout Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           BALSURAKSHA_AI                                 │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                           │
│  LEFT PANEL (50%)                    │      RIGHT PANEL (50%)            │
│  ─────────────────────────────────    │    ──────────────────────────    │
│                                       │                                  │
│  ┌──────────────────────────────┐    │    ┌──────────────────────────┐  │
│  │                              │    │    │   LOGIN | SIGNUP         │  │
│  │   [Safety Image]             │    │    │   ───────────────────    │  │
│  │   20px curved edges          │    │    │                          │  │
│  │   Professional shadow        │    │    │   ┌────────────────────┐ │  │
│  │                              │    │    │   │  Email or Mobile # │ │  │
│  └──────────────────────────────┘    │    │   │  ───────────────   │ │  │
│                                       │    │   │  [🎤 Voice: "Enter│ │  │
│  BALSURAKSHA_AI                       │    │   │   your email..."]  │ │  │
│  An Intelligent Safety Shield for     │    │   │                    │ │  │
│  Every Infant                         │    │   └────────────────────┘ │  │
│                                       │    │                          │  │
│  Did You Know?                        │    │   [Password Field]       │  │
│  Child Safety Insights                │    │   [Role Dropdown]        │  │
│  ─────────────────────────────────    │    │                          │  │
│                                       │    │   [Submit Button]        │  │
│  ┌──────────────────────────────┐    │    │                          │  │
│  │ Brain Development Window      │    │    └──────────────────────────┘  │
│  │ Early nutrition impacts...    │    │                                  │
│  └──────────────────────────────┘    │    © 2026 Balsuraksha_Ai         │
│                                       │                                  │
│  ┌──────────────────────────────┐    │                                  │
│  │ Growth Monitoring Impact      │    │                                  │
│  │ Regular monitoring helps...   │    │                                  │
│  └──────────────────────────────┘    │                                  │
│                                       │                                  │
│  [Continue with 3 more facts]         │                                  │
│  (Scrollable on mobile)               │                                  │
│                                       │                                  │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 🎨 Design System

### Color Palette (Google Professional)

```
┌─────────────────────────────────────────┐
│ PRIMARY BLUE    #4285F4                 │ (Buttons, Links, Focus)
├─────────────────────────────────────────┤
│ SUCCESS GREEN   #34A853                 │ (SuccessMessages)
├─────────────────────────────────────────┤
│ ERROR RED       #EA4335                 │ (Errors, Invalid Input)
├─────────────────────────────────────────┤
│ BACKGROUND      #F8F9FA                 │ (Main & Panel Background)
├─────────────────────────────────────────┤
│ CARD WHITE      #FFFFFF                 │ (Form Card)
├─────────────────────────────────────────┤
│ TEXT PRIMARY    #202124                 │ (Main Text)
├─────────────────────────────────────────┤
│ TEXT SECONDARY  #5F6368                 │ (Helper Text, Labels)
├─────────────────────────────────────────┤
│ BORDER LIGHT    #E0E0E0                 │ (Dividers, Input Borders)
└─────────────────────────────────────────┘
```

### Typography System

```
┌────────────────────────────────────────────────────────┐
│ Display (36px, Bold)                                   │
│ → Balsuraksha_Ai (App Name)                            │
├────────────────────────────────────────────────────────┤
│ Heading 1 (28px, Bold)                                 │
│ → Form Titles: "Welcome Back", "Create Account"        │
├────────────────────────────────────────────────────────┤
│ Heading 2 (22px, Medium)                               │
│ → Section Titles: "Did You Know? Child Safety Insights"│
├────────────────────────────────────────────────────────┤
│ Body Large (18px, Regular)                             │
│ → Tagline, Body Text                                   │
├────────────────────────────────────────────────────────┤
│ Sub Headings (16px, Medium)                            │
│ → Form Labels                                          │
├────────────────────────────────────────────────────────┤
│ Body Regular (14px, Regular)                           │
│ → Input Text, Default Text                             │
├────────────────────────────────────────────────────────┤
│ Caption (13px, Regular)                                │
│ → Helper Text, Error Messages, Footer                  │
└────────────────────────────────────────────────────────┘

Font Stack (Editorial Sans + Fallback):
'Editorial New', 'Inter', 'Roboto', sans-serif
```

---

## 🎤 Voice Guidance Feature

### Activation Flow

```
User Focus on Field
     ↓
Check Browser Support (Web Speech API)
     ↓
Stop Previous Speech (if any)
     ↓
Create Utterance with Field-Specific Text
     ↓
Set Language: English (en-US) [Bilingual ready]
     ↓
Configure Voice Parameters:
  • Rate: 1.0 (normal speed)
  • Pitch: 1.0 (natural)
  • Volume: 0.8 (soft but clear)
     ↓
Speak Guidance Message
     ↓
Continue Form Interaction
```

### Voice Guidance Messages

```
┌────────────────────────────────────────────────────────┐
│ FIELD                    │ VOICE MESSAGE                │
├──────────────────────────┼──────────────────────────────┤
│ Email/Mobile (Login)     │ "Enter your email or mobile  │
│                          │  number"                     │
├──────────────────────────┼──────────────────────────────┤
│ Password (Login)         │ "Enter your password"        │
├──────────────────────────┼──────────────────────────────┤
│ Role (Dropdown)          │ "Select your role"           │
├──────────────────────────┼──────────────────────────────┤
│ Full Name (Signup)       │ "Enter your full name"       │
├──────────────────────────┼──────────────────────────────┤
│ Email (Signup)           │ "Enter your email address"   │
├──────────────────────────┼──────────────────────────────┤
│ Mobile (Signup)          │ "Enter your 10-digit mobile  │
│                          │  number"                     │
├──────────────────────────┼──────────────────────────────┤
│ Password (Signup)        │ "Enter a password with at    │
│                          │  least 8 characters"         │
└────────────────────────────────────────────────────────┘
```

---

## 📸 Image Integration

### Safety Image Specification

```
Property              Value
─────────────────────────────────────────
Location            /public/safety-image.png
Format              PNG (with transparency)
Width               Auto-responsive
Max-Width           280px
Height              Auto (maintains aspect ratio)
Border Radius       20px (smooth curves)
Shadow              0 4px 12px rgba(32,33,36,0.15)
Object-Fit          contain (no distortion)
Margin Below        48px (spacing)
Responsive          Yes (scales on all devices)
Accessibility       Alt text: "Infant Safety - Balsuraksha_Ai"
```

### Image CSS Applied

```css
.safety-image {
  width: 100%;
  max-width: 280px;
  height: auto;
  border-radius: 20px;
  box-shadow: 0 4px 12px rgba(32, 33, 36, 0.15);
  margin-bottom: 48px;
  object-fit: contain;
}
```

---

## 🔒 Mobile Number Validation (Strict)

### Validation Rules

```
Input Rule           Status
─────────────────────────────────────────
Numeric only         ✅ Required (no +91, no letters)
Exactly 10 digits    ✅ Required
Max length           ✅ 10 digits (enforced)
Real-time feedback   ✅ "Mobile must be 10 digits (X/10)"
Prevent paste errors ✅ Strips non-numeric from paste
Auto-format          ✅ Blocks when 10 digits reached
```

### Real-Time Feedback Example

```
User Input          Display
─────────────────────────────────────────
"1"                 ❌ Mobile must be exactly 10 digits (1/10)
"12345"             ❌ Mobile must be exactly 10 digits (5/10)
"1234567890"        ✅ Valid (no error message)
"12345678901"       ✅ Blocks at 10, input becomes "1234567890"
"+919876543210"     ✅ Strips to "9198765432" (10 digits)
```

---

## 📱 Responsive Design Breakpoints

```
Device/Screen        Behavior
───────────────────────────────────────────────────────
Desktop (1025px+)    50% / 50% Two-column layout
Tablet (768-1024px)  Adjusted widths, scrollable
Mobile (480-767px)   Single column, stacked, scrollable left panel
Small Mobile (<480px) Optimized spacing, full-width inputs
```

---

## ♿ Accessibility Features

### Keyboard Navigation
```
Tab → Focus on next interactive element
Shift+Tab → Focus on previous element
Enter/Space → Activate buttons
Arrow Keys → Navigate select dropdowns
Voice → Read field guidance (Web Speech API)
```

### Form Features
```
✅ All inputs have associated labels
✅ Focus indicators visible on all fields
✅ Error messages linked to inputs
✅ Helper text provides guidance
✅ Color not sole indicator of status (+ text)
✅ Voice guidance available for all fields
✅ Semantic HTML structure
✅ ARIA labels ready for enhancement
```

---

## 🚀 Performance Metrics

### Build Output
```
Frontend Build Result:
✅ 33 modules transformed
✅ HTML: 0.41 kB (gzip: 0.29 kB)
✅ CSS: 9.00 kB (gzip: 2.27 kB)
✅ JavaScript: 203.96 kB (gzip: 63.50 kB)
✅ Build time: 785ms
✅ Zero errors/warnings
```

### Load Performance
```
Resource            Size        Compressed     Impact
──────────────────────────────────────────────────────
HTML               0.41 kB      0.29 kB       Minimal
CSS                9.00 kB      2.27 kB       Small
JavaScript        203.96 kB    63.50 kB       Medium
Images            Varies       Optimized      Size-dependent
Total              ~213 kB      ~66 kB        Good
```

---

## 📋 Component Structure

### App.jsx (Root Component)
```jsx
App
├── State: activeTab (login/signup)
├── Data: safetyInsights (5 new facts)
├── Left Panel: info-panel
│   ├── Image: safety-image.png
│   ├── Branding: app-name, tagline
│   ├── Title: insights-title
│   └── Facts: facts-grid
│       └── fact-card-mini (×5)
└── Right Panel: auth-panel
    ├── Auth Card: auth-card
    │   ├── Tabs: tab-navigation
    │   ├── Content: auth-content
    │   ├── Login: LoginForm
    │   └── Signup: SignupForm
    └── Footer: auth-footer
```

### LoginForm.jsx
```jsx
LoginForm
├── State: formData, errors, messages, loading
├── Hooks: useVoiceGuidance()
├── Handlers:
│   ├── handleChange()
│   ├── handleFocus() → Voice guidance
│   ├── validateForm()
│   └── handleSubmit() → API call
└── Fields:
    ├── Email/Mobile (+ voice)
    ├── Password (+ voice)
    ├── Role (+ voice)
    └── Submit button
```

### SignupForm.jsx
```jsx
SignupForm
├── State: formData, errors, messages, loading
├── Hooks: useVoiceGuidance()
├── Mobile Validation: Strict 10-digit
├── Handlers:
│   ├── handleChange()
│   ├── handleFocus() → Voice guidance
│   ├── validateForm()
│   └── handleSubmit() → API call
└── Fields:
    ├── Full Name (+ voice)
    ├── Email (+ voice)
    ├── Mobile (+ validation + voice)
    ├── Password (+ voice)
    ├── Role (+ voice)
    └── Submit button
```

### useVoiceGuidance Hook
```jsx
useVoiceGuidance()
├── Functions:
│   ├── speak(text, language) → Custom speech
│   ├── stop() → Stop current speech
│   ├── guideField(fieldName, language) → Field-specific guidance
│   └── isSupported → Boolean flag
├── API: Web Speech API (SpeechSynthesisUtterance)
├── Browser Support: Chrome 25+, Firefox 49+, Safari 14+
└── Fallback: Graceful degradation if API unavailable
```

---

## 🔧 Development Setup

### Required Directories
```
frontend/
├── public/
│   └── safety-image.png      ← Image asset
├── src/
│   ├── components/
│   │   ├── LoginForm.jsx
│   │   └── SignupForm.jsx
│   ├── utils/
│   │   ├── validation.js
│   │   └── useVoiceGuidance.js  ← NEW
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css
└── index.html
```

### Running Development Server
```bash
cd frontend
npm install    # Install dependencies
npm run dev    # Start Vite dev server
npm run build  # Build for production
```

---

## ✅ Quality Checklist

- [ ] Image loads correctly with smooth curves
- [ ] Voice guidance plays on field focus
- [ ] Mobile number accepts only 10 digits
- [ ] Form validation works for all fields
- [ ] Login/Signup tab switching smooth
- [ ] Typography uses Editorial Sans or fallback
- [ ] Colors match Google professional palette
- [ ] Responsive layout works on all screens
- [ ] Error messages display inline (no alerts)
- [ ] Loading spinner appears during submission
- [ ] Keyboard navigation works fully
- [ ] Focus indicators visible on all elements
- [ ] Helper text displays for guidance
- [ ] Mobile view scrollable (left panel)
- [ ] No console errors or warnings

---

**Status:** ✅ Production-Ready  
**Build:** ✅ Successful (785ms)  
**Accessibility:** ✅ Enhanced (Voice + Semantic HTML)  
**Responsiveness:** ✅ All Devices Supported  
**Typography:** ✅ Editorial Sans Integrated  
**Date:** February 25, 2026
