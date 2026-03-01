import React from 'react'

const navSections = [
    {
        label: 'CORE | ముఖ్యమైన',
        items: [
            { id: 'overview', en: 'Dashboard', te: 'డాష్‌బోర్డ్' },
            { id: 'registration', en: 'Register Child', te: 'శిశువు నమోదు' },
            { id: 'list', en: 'Child Records', te: 'శిశువుల జాబితా' },
        ]
    },
    {
        label: 'ANALYTICS | విశ్లేషణ',
        items: [
            { id: 'screening', en: 'AI Screening', te: 'AI పరిశీలన' },
            { id: 'chat', en: 'AI Assistant', te: 'AI అసిస్టెంట్' },
            { id: 'ecd', en: 'ECD Analysis', te: 'అభివృద్ధి అంచనా' },
            { id: 'tracking', en: 'Growth Tracking', te: 'ఎదుగుదల ట్రాకింగ్' },
        ]
    },
    {
        label: 'OPERATIONS | కార్యకలాపాలు',
        items: [
            { id: 'vaccines', en: 'Vaccines', te: 'టీకాలు' },
            { id: 'maps', en: 'Map & Mobility', te: 'మ్యాప్' },
            { id: 'reports', en: 'Reports', te: 'నివేదికలు' },
        ]
    }
]

const Sidebar = ({ activeView, setActiveView, user, onLogout }) => {
    const initials = user?.name
        ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
        : 'AW'

    return (
        <aside className="sidebar" role="navigation" aria-label="Main navigation">
            <div className="sidebar-brand">
                <div className="sidebar-app-name">BalSuraksha</div>
                <div className="sidebar-app-sub">Decision Support System</div>
            </div>

            <nav className="sidebar-nav">
                {navSections.map((section, si) => (
                    <React.Fragment key={si}>
                        <div className="nav-section-label">{section.label}</div>
                        {section.items.map(item => (
                            <button
                                key={item.id}
                                className={`nav-item ${activeView === item.id ? 'active' : ''}`}
                                onClick={() => setActiveView(item.id)}
                                aria-label={`${item.en} | ${item.te}`}
                                aria-current={activeView === item.id ? 'page' : undefined}
                            >
                                <span className="nav-en">{item.en}</span>
                                <span className="nav-te">{item.te}</span>
                            </button>
                        ))}
                    </React.Fragment>
                ))}
            </nav>

            <div className="sidebar-footer">
                <div className="sidebar-user-row">
                    <div className="sidebar-avatar" aria-hidden="true">{initials}</div>
                    <div className="sidebar-user-info">
                        <div className="sidebar-user-name">{user?.name || 'Worker'}</div>
                        <div className="sidebar-user-role">{user?.anganwadiCentre || 'Anganwadi Centre'}</div>
                    </div>
                    <button
                        className="sidebar-logout-btn"
                        onClick={onLogout}
                        aria-label="Sign out | సైన్ అవుట్"
                    >
                        Sign out
                    </button>
                </div>
            </div>
        </aside>
    )
}

export default Sidebar
