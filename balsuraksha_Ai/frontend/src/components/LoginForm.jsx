import React, { useState } from 'react'

const API_BASE_URL = 'http://localhost:5000/api/auth'

const roles = [
  { id: 'anganwadi_worker', en: 'Anganwadi Worker', te: 'అంగన్‌వాడీ వర్కర్' },
  { id: 'parent', en: 'Parent', te: 'తల్లిదండ్రులు' },
  { id: 'supervisor', en: 'Supervisor', te: 'సూపర్వైజర్' }
]

const LoginForm = ({ onLoginSuccess, onSwitchView }) => {
  const [formData, setFormData] = useState({ identifier: '', password: '', role: '' })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState({ text: '', textTe: '', type: '' })
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(p => ({ ...p, [name]: value }))
    if (errors[name]) setErrors(p => ({ ...p, [name]: '' }))
  }

  const handleRoleSelect = (id) => {
    setFormData(p => ({ ...p, role: id }))
    if (errors.role) setErrors(p => ({ ...p, role: '' }))
  }

  const validate = () => {
    const e = {}
    if (!formData.identifier) e.identifier = 'Email or mobile is required | ఇమెయిల్ లేదా మొబైల్ అవసరం'
    if (!formData.password) e.password = 'Password is required | పాస్వర్డ్ అవసరం'
    if (!formData.role) e.role = 'Select a role to continue | పాత్రను ఎంచుకోండి'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    setMessage({ text: '', textTe: '', type: '' })
    try {
      const resp = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      const result = await resp.json()
      if (result.success) {
        setMessage({ text: 'Login successful.', textTe: 'లాగిన్ విజయవంతమైంది.', type: 'success' })
        setTimeout(() => onLoginSuccess(result), 800)
      } else {
        setMessage({ text: result.message || 'Invalid credentials.', textTe: 'తప్పుడు వివరాలు.', type: 'error' })
      }
    } catch {
      setMessage({ text: 'Cannot connect to server. Check your connection.', textTe: 'సర్వర్‌కు కనెక్ట్ అవడం సాధ్యం కాలేదు.', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
        <img
          src="/brand-logo.png"
          alt="BalSuraksha Logo"
          style={{ width: '120px', height: 'auto', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
        />
      </div>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', fontWeight: 500, marginBottom: '0.4rem', color: 'var(--google-blue)' }}>
        Sign In
      </h2>
      <p className="auth-subtitle" style={{ fontSize: '0.83rem', color: '#666', marginBottom: '1.75rem' }}>
        Access your account <span className="te" style={{ fontFamily: 'var(--font-telugu)' }}>మీ ఖాతాను యాక్సెస్ చేయండి</span>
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
        {/* Identifier */}
        <div className="field-group" style={{ marginBottom: '1rem' }}>
          <div className="field-label field-required">
            <span className="label-en">Email or Mobile</span>
            <span className="label-te">ఇమెయిల్ లేదా మొబైల్</span>
          </div>
          <input
            className={`input ${errors.identifier ? 'is-error' : ''}`}
            type="text"
            name="identifier"
            value={formData.identifier}
            onChange={handleChange}
            placeholder="Email or mobile number | ఇమెయిల్ లేదా మొబైల్"
            aria-label="Email or mobile | ఇమెయిల్ లేదా మొబైల్"
            autoComplete="username"
          />
          {errors.identifier && <div className="field-error">{errors.identifier}</div>}
        </div>

        {/* Password */}
        <div className="field-group" style={{ marginBottom: '1.5rem' }}>
          <div className="field-label field-required">
            <span className="label-en">Password</span>
            <span className="label-te">పాస్వర్డ్</span>
          </div>
          <input
            className={`input ${errors.password ? 'is-error' : ''}`}
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Password | పాస్వర్డ్"
            aria-label="Password | పాస్వర్డ్"
            autoComplete="current-password"
          />
          {errors.password && <div className="field-error">{errors.password}</div>}
        </div>

        <button
          className="btn btn-primary btn-full"
          type="submit"
          disabled={loading}
        >
          {loading ? 'Authenticating...' : (
            <span style={{ textAlign: 'center' }}>
              Sign In
              <span className="btn-te">లాగిన్ చేయండి</span>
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
        No account?{' '}
        <a href="#" onClick={(e) => { e.preventDefault(); onSwitchView() }}>
          Register here | ఇక్కడ నమోదు చేయండి
        </a>
      </div>

      {/* Demo access */}
      <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--border-light)', paddingTop: '1rem' }}>
        <div className="t-label" style={{ color: '#999', marginBottom: '0.6rem' }}>
          Demo Access | డెమో యాక్సెస్
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {[
            { label: 'Anganwadi', id: 'anganwadi_worker', creds: { identifier: 'anganwadi@demo.com', password: 'Demo@123' } },
            { label: 'Parent', id: 'parent', creds: { identifier: 'parent@demo.com', password: 'Demo@123' } },
            { label: 'Supervisor', id: 'supervisor', creds: { identifier: 'supervisor@demo.com', password: 'Demo@123' } }
          ].map(d => (
            <button
              key={d.id}
              type="button"
              className="btn btn-secondary"
              style={{ height: '32px', padding: '0 12px', fontSize: '0.75rem' }}
              onClick={() => setFormData({ identifier: d.creds.identifier, password: d.creds.password, role: d.id })}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>
    </>
  )
}

export default LoginForm
