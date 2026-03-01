import React from 'react'

const ParentSidebar = ({ activeView, setActiveView, user, onLogout }) => {
    const navItems = [
        { id: 'overview', en: 'Overview', te: 'అవలోకనం' },
        { id: 'profile', en: 'Child Profile', te: 'శిశువు ప్రొఫైల్' },
        { id: 'ai-screening', en: 'AI Screening', te: 'AI పరిశీలన' },
        { id: 'screening-reports', en: 'Health Reports', te: 'ఆరోగ్య నివేదికలు' },
        { id: 'vaccines', en: 'Vaccinations', te: 'టీకాలు' },
        { id: 'growth-tracking', en: 'Growth Status', te: 'వృద్ధి స్థితి' },
        { id: 'referrals', en: 'Hospital Visits', te: 'ఆసుపత్రి సందర్శనలు' },
        { id: 'diet', en: 'Diet Plan', te: 'ఆహార ప్రణాళిక' },
        { id: 'chat', en: 'AI Assistant', te: 'AI సహాయకుడు' },
        { id: 'archives', en: 'Graduation Reports', te: 'గ్రాడ్యుయేషన్ నివేదికలు' },
        { id: 'settings', en: 'Settings', te: 'సెట్టింగ్‌లు' }
    ]

    const initials = user?.name
        ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
        : 'PA'

    return (
        <aside className="sidebar parent-sidebar">
            <div className="sidebar-brand">
                <span className="sidebar-app-name">BALSURAKSHA</span>
                <span className="sidebar-app-sub">PARENT PORTAL</span>
            </div>

            <nav className="sidebar-nav">
                <div className="nav-section-label">MONITORING | పర్యవేక్షణ</div>
                {navItems.map(item => (
                    <button
                        key={item.id}
                        className={`nav-item ${activeView === item.id ? 'active' : ''}`}
                        onClick={() => setActiveView(item.id)}
                    >
                        <span className="nav-en">{item.en}</span>
                        <span className="nav-te">{item.te}</span>
                    </button>
                ))}
            </nav>

            <div className="sidebar-footer">
                <div className="sidebar-user-row">
                    <div className="sidebar-avatar">{initials}</div>
                    <div className="sidebar-user-info">
                        <div className="sidebar-user-name">{user?.name || 'Parent'}</div>
                        <div className="sidebar-user-role">Parent | తల్లిదండ్రులు</div>
                    </div>
                    <button className="sidebar-logout-btn" onClick={onLogout}>
                        LOGOUT
                    </button>
                </div>
            </div>
        </aside>
    )
}

export default ParentSidebar
