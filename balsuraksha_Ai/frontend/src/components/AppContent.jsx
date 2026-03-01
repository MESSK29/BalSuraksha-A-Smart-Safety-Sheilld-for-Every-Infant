import React, { useState } from 'react'
import LoginForm from './LoginForm'
import SignupForm from './SignupForm'
import WorkerDashboard from './dashboard/WorkerDashboard'
import ParentDashboard from './dashboard/ParentDashboard'
import SupervisorDashboard from './dashboard/SupervisorDashboard'
import { useAuth } from '../contexts/AuthContext'

const features = [
    {
        en: 'Nutritional Support',
        te: 'పోషకాహార మద్దతు',
        desc: 'Real-time malnutrition risk tracking and dietary alerts for every registered child.',
        descTe: 'నమోదిత ప్రతి శిశువుకు పోషకాహార లోప ట్రాకింగ్.'
    },
    {
        en: 'Health Surveillance',
        te: 'ఆరోగ్య పర్యవేక్షణ',
        desc: 'AI-powered screening for developmental delays and timely medical referrals.',
        descTe: 'AI ద్వారా అభివృద్ధి జాప్యాల స్క్రీనింగ్.'
    },
    {
        en: 'Rural Connectivity',
        te: 'గ్రామీణ అనుసంధానం',
        desc: 'Bridging Anganwadi workers with supervisors and medical officers seamlessly.',
        descTe: 'అంగన్‌వాడీ వర్కర్లను అధికారులతో అనుసంధానించడం.'
    }
]

const AppContent = () => {
    const { auth, login, logout, role } = useAuth()
    const [view, setView] = useState('login')

    if (auth) {
        if (role === 'anganwadi_worker') return <WorkerDashboard user={auth.user} onLogout={logout} />
        if (role === 'parent') return <ParentDashboard user={auth.user} onLogout={logout} />
        if (role === 'supervisor') return <SupervisorDashboard user={auth.user} onLogout={logout} />
    }

    return (
        <div className="auth-shell">
            {/* LEFT — gradient panel */}
            <div className="auth-left">
                <div className="auth-brand">
                    <div className="auth-app-name">BalSuraksha</div>
                    <div className="auth-tagline">
                        An Intelligent Safety Shield for Every Infant
                        <span className="te">ప్రతి శిశువుకు మేధోపరమైన రక్షణ కవచం</span>
                    </div>
                </div>
                <div className="auth-feature-list">
                    {features.map((f, i) => (
                        <div key={i} className="auth-feature-item">
                            <h4>{f.en} <span className="te" style={{ fontSize: '0.83rem', fontWeight: 400, opacity: 0.7, fontFamily: 'var(--font-telugu)' }}>{f.te}</span></h4>
                            <p>{f.desc}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* RIGHT — form panel */}
            <div className="auth-right">
                <div className="auth-form-box">
                    {view === 'login' ? (
                        <LoginForm onLoginSuccess={login} onSwitchView={() => setView('signup')} />
                    ) : (
                        <SignupForm onLoginSuccess={login} onSwitchView={() => setView('login')} />
                    )}
                </div>
            </div>
        </div>
    )
}

export default AppContent
