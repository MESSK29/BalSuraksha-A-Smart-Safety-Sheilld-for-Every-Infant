import React from 'react'
import { Menu, ChevronRight } from 'lucide-react'

const VIEW_LABELS = {
    'overview': { en: 'Overview', te: 'అవలోకనం' },
    'profile': { en: 'Child Profile', te: 'శిశువు ప్రొఫైల్' },
    'screening-reports': { en: 'Health Reports', te: 'ఆరోగ్య నివేదికలు' },
    'vaccines': { en: 'Vaccinations', te: 'టీకాలు' },
    'growth-tracking': { en: 'Growth Status', te: 'వృద్ధి స్థితి' },
    'referrals': { en: 'Hospital Visits', te: 'ఆసుపత్రి సందర్శనలు' },
    'diet': { en: 'Diet Plan', te: 'ఆహార ప్రణాళిక' },
    'chat': { en: 'AI Assistant', te: 'AI సహాయకుడు' },
    'settings': { en: 'Settings', te: 'సెట్టింగ్‌లు' }
}

const ParentTopNavbar = ({ user, activeView, onMobileToggle }) => {
    const current = VIEW_LABELS[activeView] || { en: 'Dashboard', te: 'డాష్‌బోర్డ్' }

    return (
        <header className="topbar">
            <div className="topbar-left">
                <button className="mobile-menu-btn" onClick={onMobileToggle}>
                    <Menu size={20} />
                </button>
                <nav className="breadcrumb">
                    <span className="breadcrumb-item">Parent Portal</span>
                    <ChevronRight size={12} className="breadcrumb-sep" />
                    <span className="breadcrumb-item current">
                        {current.en} <span className="te" style={{ fontSize: '0.85em', opacity: 0.7 }}>({current.te})</span>
                    </span>
                </nav>
            </div>

            <div className="topbar-right">
                <div className="role-badge">PARENT</div>
                <div className="topbar-user">
                    <span className="topbar-user-name">{user?.name || 'Parent'}</span>
                    <span className="topbar-user-centre">Balsuraksha AI</span>
                </div>
            </div>
        </header>
    )
}

export default ParentTopNavbar
