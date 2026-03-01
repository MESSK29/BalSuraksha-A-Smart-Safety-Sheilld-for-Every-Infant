import React, { useState } from 'react'
import { User, Bell, Globe, Shield, Save, LogOut } from 'lucide-react'
import { useToast } from '../../utils/ToastContext'

const Settings = ({ user, onLogout }) => {
    const toast = useToast()
    const [profile, setProfile] = useState({
        name: user?.name || '',
        email: user?.email || '',
        mobile: user?.mobile || '',
        centre: user?.anganwadiCentre || ''
    })
    const [notifications, setNotifications] = useState({
        email: true,
        push: true,
        sms: false
    })
    const [language, setLanguage] = useState('en')

    const handleSaveProfile = (e) => {
        e.preventDefault()
        toast.success('Profile updated successfully! (ప్రొఫైల్ నవీకరించబడింది)')
    }

    const handleToggleNotif = (key) => {
        setNotifications(prev => ({ ...prev, [key]: !prev[key] }))
        toast.info(`${key.charAt(0).toUpperCase() + key.slice(1)} notifications updated`)
    }

    return (
        <div className="settings-container">
            <h2 className="section-title">Account Settings (సెట్టింగ్‌లు)</h2>

            <div className="settings-grid">
                <div className="settings-section card">
                    <div className="section-header">
                        <User size={20} />
                        <h3>Profile Information</h3>
                    </div>
                    <form className="settings-form" onSubmit={handleSaveProfile}>
                        <div className="form-group">
                            <label>Full Name</label>
                            <input type="text" value={profile.name} onChange={e => setProfile({ ...profile, name: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label>Mobile Number</label>
                            <input type="tel" value={profile.mobile} readOnly className="readonly-input" />
                            <small>Contact administrator to change mobile number</small>
                        </div>
                        <div className="form-group">
                            <label>Anganwadi Centre</label>
                            <input type="text" value={profile.centre} readOnly className="readonly-input" />
                        </div>
                        <button type="submit" className="btn-primary">
                            <Save size={16} /> Save Changes
                        </button>
                    </form>
                </div>

                <div className="settings-section card">
                    <div className="section-header">
                        <Bell size={20} />
                        <h3>Notifications</h3>
                    </div>
                    <div className="settings-list">
                        <div className="settings-item">
                            <div className="item-info">
                                <strong>Email Notifications</strong>
                                <span>Receive alerts via email</span>
                            </div>
                            <label className="switch">
                                <input type="checkbox" checked={notifications.email} onChange={() => handleToggleNotif('email')} />
                                <span className="slider round"></span>
                            </label>
                        </div>
                        <div className="settings-item">
                            <div className="item-info">
                                <strong>Push Notifications</strong>
                                <span>Receive alerts on this device</span>
                            </div>
                            <label className="switch">
                                <input type="checkbox" checked={notifications.push} onChange={() => handleToggleNotif('push')} />
                                <span className="slider round"></span>
                            </label>
                        </div>
                        <div className="settings-item">
                            <div className="item-info">
                                <strong>SMS Alerts</strong>
                                <span>Receive critical alerts via SMS</span>
                            </div>
                            <label className="switch">
                                <input type="checkbox" checked={notifications.sms} onChange={() => handleToggleNotif('sms')} />
                                <span className="slider round"></span>
                            </label>
                        </div>
                    </div>
                </div>

                <div className="settings-section card">
                    <div className="section-header">
                        <Globe size={20} />
                        <h3>Language Preferences</h3>
                    </div>
                    <div className="settings-list">
                        <button className={`lang-btn ${language === 'en' ? 'active' : ''}`} onClick={() => setLanguage('en')}>
                            English
                        </button>
                        <button className={`lang-btn ${language === 'te' ? 'active' : ''}`} onClick={() => setLanguage('te')}>
                            తెలుగు (Telugu)
                        </button>
                    </div>
                </div>

                <div className="settings-section card security-section">
                    <div className="section-header">
                        <Shield size={20} />
                        <h3>Security & Sessions</h3>
                    </div>
                    <div className="settings-list">
                        <button className="btn-secondary" style={{ color: 'var(--color-danger)', borderColor: 'var(--color-danger-bg)' }} onClick={onLogout}>
                            <LogOut size={16} /> Sign Out of All Devices
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Settings
