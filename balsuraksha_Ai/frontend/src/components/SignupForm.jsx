import React, { useState } from 'react'
import { ANGANWADI_CENTRES } from '../utils/constants'

const API_BASE_URL = 'http://localhost:5000/api/auth'

const roles = [
  { id: 'anganwadi_worker', en: 'Anganwadi Worker', te: 'అంగన్‌వాడీ వర్కర్' },
  { id: 'parent', en: 'Parent', te: 'తల్లిదండ్రులు' },
  { id: 'supervisor', en: 'Supervisor', te: 'సూపర్వైజర్' }
]

const SignupForm = ({ onLoginSuccess, onSwitchView }) => {
  const [formData, setFormData] = useState({
    fullName: '', email: '', mobile: '', password: '', role: '', anganwadiCentre: ''
  })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState({ text: '', textTe: '', type: '' })
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    if (name === 'mobile') {
      const digits = value.replace(/\D/g, '').slice(0, 10)
      setFormData(p => ({ ...p, mobile: digits }))
    } else {
      setFormData(p => ({ ...p, [name]: value }))
    }
    if (errors[name]) setErrors(p => ({ ...p, [name]: '' }))
  }

  const handleRoleSelect = (id) => {
    setFormData(p => ({ ...p, role: id }))
    if (errors.role) setErrors(p => ({ ...p, role: '' }))
  }

  const validate = () => {
    const e = {}
    if (!formData.fullName) e.fullName = 'Full name is required | పూర్తి పేరు అవసరం'
    if (!formData.email) e.email = 'Email is required | ఇమెయిల్ అవసరం'
    if (!/^\d{10}$/.test(formData.mobile)) e.mobile = '10-digit mobile required | 10 అంకెల మొబైల్ అవసరం'
    if (formData.password.length < 8) e.password = 'Minimum 8 characters | కనీసం 8 అక్షరాలు'
    if (!formData.role) e.role = 'Select a role | పాత్రను ఎంచుకోండి'
    if (!formData.anganwadiCentre) e.anganwadiCentre = 'Select your centre | కేంద్రాన్ని ఎంచుకోండి'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      const resp = await fetch(`${API_BASE_URL}/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      const result = await resp.json()
      if (result.success) {
        setMessage({ text: 'Account created successfully.', textTe: 'ఖాతా విజయవంతంగా సృష్టించబడింది.', type: 'success' })
        setTimeout(() => onLoginSuccess(result), 1500)
      } else {
        setMessage({ text: result.message || 'Registration failed.', textTe: 'నమోదు విఫలమైంది.', type: 'error' })
      }
    } catch {
      setMessage({ text: 'Cannot connect to server. Check your connection.', textTe: 'సర్వర్‌కు కనెక్ట్ అవడం సాధ్యం కాలేదు.', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 500, marginBottom: '0.3rem' }}>
        Create Account
      </h2>
      <p className="auth-subtitle" style={{ fontSize: '0.83rem', color: '#666', marginBottom: '1.5rem' }}>
        Register to get started <span className="te" style={{ fontFamily: 'var(--font-telugu)' }}>నమోదు చేసుకోండి</span>
      </p>

      {/* Role selector */}
      <div style={{ marginBottom: '1.25rem' }}>
        <div className="field-label" style={{ marginBottom: '0.5rem' }}>
          <span className="label-en">Select Role</span>
          <span className="label-te">పాత్రను ఎంచుకోండి</span>
        </div>
        <div className="role-selector">
          {roles.map(r => (
            <button
              key={r.id}
              type="button"
              className={`role-tile ${formData.role === r.id ? 'selected' : ''}`}
              onClick={() => handleRoleSelect(r.id)}
              aria-label={`${r.en} | ${r.te}`}
            >
              <span className="role-en">{r.en}</span>
              <span className="role-te">{r.te}</span>
            </button>
          ))}
        </div>
        {errors.role && <div className="field-error">{errors.role}</div>}
      </div>

      <form onSubmit={handleSubmit} noValidate>
        {/* Centre */}
        <div className="form-section-divider"><span>Anganwadi Centre | ఆంగన్వాడి కేంద్రం</span></div>
        <div className="field-group" style={{ marginBottom: '1rem' }}>
          <div className="field-label field-required">
            <span className="label-en">Centre</span>
            <span className="label-te">కేంద్రం</span>
          </div>
          <div className="select-wrapper">
            <select
              className={`input select-input ${errors.anganwadiCentre ? 'is-error' : ''}`}
              name="anganwadiCentre"
              value={formData.anganwadiCentre}
              onChange={handleChange}
              aria-label="Anganwadi Centre | ఆంగన్వాడి కేంద్రం"
            >
              <option value="">Select centre | కేంద్రాన్ని ఎంచుకోండి</option>
              {ANGANWADI_CENTRES.map((c, i) => (
                <option key={i} value={c.name}>{c.name} — {c.address}</option>
              ))}
            </select>
          </div>
          {errors.anganwadiCentre && <div className="field-error">{errors.anganwadiCentre}</div>}
        </div>

        {/* Personal details */}
        <div className="form-section-divider"><span>Personal Details | వ్యక్తిగత వివరాలు</span></div>
        <div className="form-grid-2" style={{ marginBottom: '1rem' }}>
          <div className="field-group">
            <div className="field-label field-required">
              <span className="label-en">Full Name</span>
              <span className="label-te">పూర్తి పేరు</span>
            </div>
            <input
              className={`input ${errors.fullName ? 'is-error' : ''}`}
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Full name | పూర్తి పేరు"
              aria-label="Full Name | పూర్తి పేరు"
            />
            {errors.fullName && <div className="field-error">{errors.fullName}</div>}
          </div>
          <div className="field-group">
            <div className="field-label field-required">
              <span className="label-en">Email</span>
              <span className="label-te">ఇమెయిల్</span>
            </div>
            <input
              className={`input ${errors.email ? 'is-error' : ''}`}
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Email address | ఇమెయిల్"
              aria-label="Email | ఇమెయిల్"
            />
            {errors.email && <div className="field-error">{errors.email}</div>}
          </div>
        </div>

        <div className="form-grid-2" style={{ marginBottom: '1.5rem' }}>
          <div className="field-group">
            <div className="field-label field-required">
              <span className="label-en">Mobile</span>
              <span className="label-te">మొబైల్</span>
            </div>
            <input
              className={`input ${errors.mobile ? 'is-error' : ''}`}
              name="mobile"
              value={formData.mobile}
              onChange={handleChange}
              placeholder="10-digit number | 10 అంకెలు"
              aria-label="Mobile | మొబైల్"
            />
            {errors.mobile && <div className="field-error">{errors.mobile}</div>}
          </div>
          <div className="field-group">
            <div className="field-label field-required">
              <span className="label-en">Password</span>
              <span className="label-te">పాస్వర్డ్</span>
            </div>
            <input
              className={`input ${errors.password ? 'is-error' : ''}`}
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Min 8 characters | కనీసం 8 అక్షరాలు"
              aria-label="Password | పాస్వర్డ్"
              autoComplete="new-password"
            />
            {errors.password && <div className="field-error">{errors.password}</div>}
          </div>
        </div>

        <button className="btn btn-primary btn-full" type="submit" disabled={loading}>
          {loading ? 'Creating account...' : (
            <span style={{ textAlign: 'center' }}>
              Create Account
              <span className="btn-te">ఖాతా సృష్టించండి</span>
            </span>
          )}
        </button>

        {message.text && (
          <div className={`form-message ${message.type}`} style={{ marginTop: '0.75rem' }}>
            <span>{message.text}</span>
            <span className="msg-te">{message.textTe}</span>
          </div>
        )}
      </form>

      <div className="auth-switch">
        Already have an account?{' '}
        <a href="#" onClick={(e) => { e.preventDefault(); onSwitchView() }}>
          Sign in | లాగిన్ చేయండి
        </a>
      </div>
    </>
  )
}

export default SignupForm
