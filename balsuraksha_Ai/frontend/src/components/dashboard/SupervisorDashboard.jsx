import React, { useState } from 'react'
import TopNavbar from './TopNavbar'
import SupervisorOverview from './supervisor/SupervisorOverview'
import WorkerPerformance from './supervisor/WorkerPerformance'
import ChildrenRegistry from './supervisor/ChildrenRegistry'
import RiskAlerts from './supervisor/RiskAlerts'
import TrendCharts from './supervisor/TrendCharts'
import AiInsights from './supervisor/AiInsights'
import SupervisorReports from './supervisor/SupervisorReports'

const navSections = [
    {
        label: 'ANALYTICS | విశ్లేషణలు',
        items: [
            { id: 'overview', en: 'Command Center', te: 'కమాండ్ సెంటర్' },
            { id: 'alerts', en: 'Risk Alerts', te: 'ప్రమాద హెచ్చరికలు' },
        ]
    },
    {
        label: 'MONITORING | పర్యవేక్షణ',
        items: [
            { id: 'workers', en: 'Worker Performance', te: 'వర్కర్ పనితీరు' },
            { id: 'children', en: 'Children Registry', te: 'శిశువుల రిజిస్ట్రీ' },
        ]
    },
    {
        label: 'INTELLIGENCE | మేధస్సు',
        items: [
            { id: 'trends', en: 'Trends & Charts', te: 'ట్రెండ్‌లు & చార్ట్‌లు' },
            { id: 'insights', en: 'AI Insights', te: 'AI అంతర్దృష్టులు' },
            { id: 'reports', en: 'Reports & Export', te: 'నివేదికలు & ఎగుమతి' },
        ]
    }
]

const VIEW_LABELS = {
    overview: { en: 'Command Center', te: 'కమాండ్ సెంటర్' },
    alerts: { en: 'Risk Alerts', te: 'ప్రమాద హెచ్చరికలు' },
    workers: { en: 'Worker Performance', te: 'వర్కర్ పనితీరు' },
    children: { en: 'Children Registry', te: 'శిశువుల రిజిస్ట్రీ' },
    trends: { en: 'Trends & Charts', te: 'ట్రెండ్‌లు & చార్ట్‌లు' },
    insights: { en: 'AI Insights', te: 'AI అంతర్దృష్టులు' },
    reports: { en: 'Reports & Export', te: 'నివేదికలు & ఎగుమతి' },
}

const SupervisorSidebar = ({ activeView, setActiveView, user, onLogout }) => {
    const initials = user?.name
        ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
        : 'SV'

    return (
        <aside className="sidebar" role="navigation" aria-label="Supervisor navigation">
            <div className="sidebar-brand">
                <div className="sidebar-app-name">BalSuraksha</div>
                <div className="sidebar-app-sub">Supervisor Intelligence Portal</div>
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
                        <div className="sidebar-user-name">{user?.name || 'Supervisor'}</div>
                        <div className="sidebar-user-role">PHC Supervisor</div>
                    </div>
                    <button className="sidebar-logout-btn" onClick={onLogout} aria-label="Sign out">
                        Sign out
                    </button>
                </div>
            </div>
        </aside>
    )
}

const SupervisorTopBar = ({ user, activeView }) => {
    const viewLabel = VIEW_LABELS[activeView] || VIEW_LABELS.overview
    return (
        <div className="topbar">
            <div className="topbar-left">
                <div className="breadcrumb">
                    <span className="breadcrumb-item">Supervisor Portal</span>
                    <span className="breadcrumb-separator">/</span>
                    <span className="breadcrumb-current">
                        {viewLabel.en} <span className="te" style={{ marginLeft: '4px', opacity: 0.6 }}>{viewLabel.te}</span>
                    </span>
                </div>
            </div>
            <div className="topbar-right">
                <div className="badge" style={{ backgroundColor: 'var(--teal)', color: '#000', fontSize: '0.65rem', padding: '2px 10px', fontWeight: 600 }}>
                    SUPERVISOR
                </div>
                <span className="topbar-user">{user?.name || 'Supervisor'}</span>
            </div>
        </div>
    )
}

const SupervisorDashboard = ({ user, onLogout }) => {
    const [activeView, setActiveView] = useState('overview')

    const renderView = () => {
        switch (activeView) {
            case 'overview': return <SupervisorOverview />
            case 'workers': return <WorkerPerformance />
            case 'children': return <ChildrenRegistry />
            case 'alerts': return <RiskAlerts />
            case 'trends': return <TrendCharts />
            case 'insights': return <AiInsights />
            case 'reports': return <SupervisorReports />
            default: return <SupervisorOverview />
        }
    }

    return (
        <div className="dashboard-shell">
            <SupervisorSidebar
                activeView={activeView}
                setActiveView={setActiveView}
                user={{ ...user, role: 'supervisor' }}
                onLogout={onLogout}
            />
            <div className="dashboard-main">
                <SupervisorTopBar user={{ ...user, role: 'supervisor' }} activeView={activeView} />
                <div className="dashboard-content">
                    {renderView()}
                </div>
            </div>
        </div>
    )
}

export default SupervisorDashboard
