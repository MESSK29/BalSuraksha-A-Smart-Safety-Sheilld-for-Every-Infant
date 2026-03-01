import React, { useState, useEffect } from 'react'
import { Settings, User, Phone, Lock, Trash2, LogOut, Save, AlertTriangle, Shield, Calendar, Building, Edit2 } from 'lucide-react'
import api from '../../../utils/apiConfig'

const ParentSettings = ({ user, onLogout }) => {
    const [profile, setProfile] = useState(null)
    const [loading, setLoading] = useState(true)
    const [editing, setEditing] = useState(false)
    const [form, setForm] = useState({ fullName: '', mobile: '' })
    const [passwordForm, setPasswordForm] = useState({ password: '', confirmPassword: '' })
    const [showPasswordSection, setShowPasswordSection] = useState(false)
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
    const [message, setMessage] = useState({ text: '', type: '' })

    useEffect(() => {
        const fetch = async () => {
            try {
                const resp = await api.get('/api/parent/settings')
                if (resp.data.success) {
                    setProfile(resp.data.profile)
                    setForm({ fullName: resp.data.profile.full_name || '', mobile: resp.data.profile.mobile || '' })
                }
            } catch (e) {
                console.error(e)
            } finally {
                setLoading(false)
            }
        }
        fetch()
    }, [])

    const showMsg = (text, type = 'success') => {
        setMessage({ text, type })
        setTimeout(() => setMessage({ text: '', type: '' }), 4000)
    }

    const handleSaveProfile = async () => {
        try {
            await api.put('/api/parent/settings', form)
            showMsg('Profile updated successfully | ప్రొఫైల్ సేవ్ చేయబడింది')
            setEditing(false)
        } catch (e) {
            showMsg('Update failed. | అప్‌డేట్ విఫలమైంది', 'error')
        }
    }

    const handleChangePassword = async () => {
        if (passwordForm.password !== passwordForm.confirmPassword) {
            showMsg('Passwords do not match | పాస్‌వర్డ్‌లు సరిపోలడం లేదు', 'error')
            return
        }
        if (passwordForm.password.length < 6) {
            showMsg('Password too short | పాస్‌వర్డ్ చాలా చిన్నగా ఉంది', 'error')
            return
        }
        try {
            await api.put('/api/parent/settings', { password: passwordForm.password })
            showMsg('Password changed successfully | పాస్‌వర్డ్ మార్చబడింది')
            setShowPasswordSection(false)
            setPasswordForm({ password: '', confirmPassword: '' })
        } catch (e) {
            showMsg('Password change failed.', 'error')
        }
    }

    const handleDeleteAccount = async () => {
        try {
            await api.delete('/api/parent/account')
            localStorage.removeItem('auth')
            onLogout()
        } catch (e) {
            showMsg('Account deletion failed.', 'error')
        }
    }

    if (loading) return <div className="loading-bar"></div>

    return (
        <div className="page-content">
            <div className="flex flex-between align-center mb-3">
                <div className="t-section-hdr">
                    Account Settings
                    <span className="te" style={{ marginLeft: '8px', color: '#666' }}>ఖాతా నిర్వహణ</span>
                </div>
                {message.text && (
                    <div className={`badge ${message.type === 'error' ? 'severity-high' : 'severity-low'}`} style={{ fontSize: '0.8rem' }}>
                        {message.text}
                    </div>
                )}
            </div>

            <div className="grid grid-2 flex-gap-lg">
                <div className="flex flex-col flex-gap-md">
                    {/* Profile Information */}
                    <div className="card">
                        <div className="card-header">
                            <h3 className="card-title">Profile Information | ప్రొఫైల్ వివరాలు</h3>
                            <User size={16} color="var(--teal)" />
                        </div>
                        <div className="card-body">
                            <div className="form-group mb-2">
                                <label className="t-label">Full Name | పూర్తి పేరు</label>
                                {editing ? (
                                    <input
                                        type="text"
                                        value={form.fullName}
                                        onChange={e => setForm({ ...form, fullName: e.target.value })}
                                        className="input-text"
                                        placeholder="Enter your name"
                                    />
                                ) : (
                                    <p className="t-data" style={{ fontSize: '1rem' }}>{profile?.full_name || 'N/A'}</p>
                                )}
                            </div>

                            <div className="form-group mb-2">
                                <label className="t-label">Registered Mobile | మొబైల్ నంబర్</label>
                                {editing ? (
                                    <input
                                        type="text"
                                        value={form.mobile}
                                        onChange={e => setForm({ ...form, mobile: e.target.value })}
                                        className="input-text t-mono"
                                    />
                                ) : (
                                    <p className="t-data t-mono">{profile?.mobile || 'N/A'}</p>
                                )}
                            </div>

                            <div className="grid grid-2 flex-gap-sm mb-2">
                                <div className="flex flex-col">
                                    <span className="t-label">Account Role | పాత్ర</span>
                                    <span className="t-mono" style={{ fontSize: '0.75rem', color: 'var(--teal)' }}>PARENT PORTAL</span>
                                </div>
                                <div className="flex flex-col">
                                    <span className="t-label">Member Since</span>
                                    <span className="t-mono" style={{ fontSize: '0.75rem' }}>
                                        {profile?.created_at ? new Date(profile.created_at).toLocaleDateString('en-IN').toUpperCase() : 'N/A'}
                                    </span>
                                </div>
                            </div>

                            <div className="divider mt-2 mb-2"></div>

                            <div className="flex flex-gap-sm">
                                {!editing ? (
                                    <button className="btn btn-secondary btn-sm" onClick={() => setEditing(true)}>
                                        <Edit2 size={12} className="mr-1" /> Edit Profile | మార్చు
                                    </button>
                                ) : (
                                    <>
                                        <button className="btn btn-primary btn-sm flex-1" onClick={handleSaveProfile}>
                                            <Save size={12} className="mr-1" /> Save | సేవ్
                                        </button>
                                        <button className="btn btn-secondary btn-sm" onClick={() => setEditing(false)}>Cancel</button>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Organization Link */}
                    <div className="card">
                        <div className="card-header">
                            <h3 className="card-title">Associated Organization</h3>
                            <Building size={16} color="var(--teal)" />
                        </div>
                        <div className="card-body">
                            <div className="flex flex-col flex-gap-xs">
                                <span className="t-label">Anganwadi Centre | అంగన్‌వాడీ కేంద్రం</span>
                                <span className="t-body" style={{ fontSize: '0.85rem' }}>{profile?.anganwadi_centre || 'NOT ASSIGNED'}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex flex-col flex-gap-md">
                    {/* Security Section */}
                    <div className="card">
                        <div className="card-header">
                            <h3 className="card-title">Security & Password | భద్రత</h3>
                            <Shield size={16} color="var(--teal)" />
                        </div>
                        <div className="card-body">
                            {!showPasswordSection ? (
                                <button className="btn btn-secondary btn-sm" onClick={() => setShowPasswordSection(true)}>
                                    <Lock size={12} className="mr-1" /> Change Password | పాస్‌వర్డ్ మార్చు
                                </button>
                            ) : (
                                <div className="flex flex-col flex-gap-sm">
                                    <div className="form-group">
                                        <label className="t-label">New Password | కొత్త పాస్‌వర్డ్</label>
                                        <input
                                            type="password"
                                            value={passwordForm.password}
                                            onChange={e => setPasswordForm({ ...passwordForm, password: e.target.value })}
                                            className="input-text"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="t-label">Confirm Password | నిర్ధారించు</label>
                                        <input
                                            type="password"
                                            value={passwordForm.confirmPassword}
                                            onChange={e => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                                            className="input-text"
                                        />
                                    </div>
                                    <div className="flex flex-gap-sm mt-1">
                                        <button className="btn btn-primary btn-sm flex-1" onClick={handleChangePassword}>
                                            Update Password | నవీకరించు
                                        </button>
                                        <button className="btn btn-secondary btn-sm" onClick={() => setShowPasswordSection(false)}>Cancel</button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Danger Zone */}
                    <div className="card" style={{ borderLeft: '4px solid #ef4444' }}>
                        <div className="card-header">
                            <h3 className="card-title" style={{ color: '#ef4444' }}>Danger Zone | ఖాతా చర్యలు</h3>
                            <AlertTriangle size={16} color="#ef4444" />
                        </div>
                        <div className="card-body">
                            <p className="t-label mb-2" style={{ color: '#888', fontSize: '0.75rem', lineHeight: '1.4' }}>
                                Account deletion is permanent. All portal access will be revoked immediately.
                                <span className="te" style={{ display: 'block' }}>ఖాతా తొలగింపు శాశ్వతమైనది. అన్ని పోర్టల్ యాక్సెస్ వెంటనే రద్దు చేయబడుతుంది.</span>
                            </p>

                            {!showDeleteConfirm ? (
                                <button className="btn btn-danger btn-sm" onClick={() => setShowDeleteConfirm(true)}>
                                    <Trash2 size={12} className="mr-1" /> Delete My Account | ఖాతా తొలగించు
                                </button>
                            ) : (
                                <div className="p-1" style={{ backgroundColor: '#fff5f5', borderRadius: '4px', border: '1px solid #feb2b2' }}>
                                    <p className="t-label mb-2" style={{ color: '#c53030' }}>Are you absolutely sure? | మీరు ఖచ్చితంగా ఉన్నారా?</p>
                                    <div className="flex flex-gap-sm">
                                        <button className="btn btn-danger btn-sm flex-1" onClick={handleDeleteAccount}>Confirm Delete</button>
                                        <button className="btn btn-secondary btn-sm" onClick={() => setShowDeleteConfirm(false)}>Cancel</button>
                                    </div>
                                </div>
                            )}

                            <div className="divider mt-2 mb-2"></div>

                            <button className="btn btn-secondary btn-sm" style={{ width: '100%', justifyContent: 'center' }} onClick={onLogout}>
                                <LogOut size={12} className="mr-1" /> Logout from Session | లాగ్‌అవుట్
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ParentSettings
