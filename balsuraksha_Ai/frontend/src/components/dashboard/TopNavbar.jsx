import React from 'react'

const VIEW_LABELS = {
    overview: { en: 'Dashboard Overview', te: 'డాష్‌బోర్డ్' },
    registration: { en: 'Child Registration', te: 'శిశువు నమోదు' },
    list: { en: 'Child Records', te: 'శిశువుల జాబితా' },
    screening: { en: 'AI Screening', te: 'AI పరిశీలన' },
    chat: { en: 'AI Assistant', te: 'AI అసిస్టెంట్' },
    ecd: { en: 'ECD Analysis', te: 'అభివృద్ధి అంచనా' },
    vaccines: { en: 'Vaccine Schedule', te: 'టీకా షెడ్యూల్' },
    tracking: { en: 'Growth Tracking', te: 'ఎదుగుదల ట్రాకింగ్' },
    maps: { en: 'Map & Mobility', te: 'మ్యాప్' },
    reports: { en: 'Reports', te: 'నివేదికలు' },
    team: { en: 'Team Overview', te: 'బృందం' },
    attendance: { en: 'Attendance', te: 'హాజరు' },
    approvals: { en: 'Approval Queue', te: 'ఆమోద క్యూ' },
}

const ROLE_LABELS = {
    anganwadi_worker: { en: 'Anganwadi Worker', te: 'అంగన్‌వాడీ వర్కర్' },
    supervisor: { en: 'Supervisor', te: 'సూపర్వైజర్' },
    parent: { en: 'Parent', te: 'తల్లిదండ్రులు' },
}

const TopNavbar = ({ user, activeView }) => {
    const currentLabel = VIEW_LABELS[activeView] || VIEW_LABELS.overview
    const roleKey = user?.role || 'anganwadi_worker'
    const roleLabel = ROLE_LABELS[roleKey] || ROLE_LABELS.anganwadi_worker

    return (
        <header className="topbar" role="banner">
            <div className="topbar-left">
                <nav className="breadcrumb" aria-label="Breadcrumb">
                    <span className="breadcrumb-item">BalSuraksha</span>
                    <span className="breadcrumb-sep" aria-hidden="true">/</span>
                    <span className="breadcrumb-item current" aria-current="page">
                        {currentLabel.en}
                    </span>
                </nav>
            </div>

            <div className="topbar-right">
                <div
                    className="role-badge"
                    title={`${roleLabel.en} | ${roleLabel.te}`}
                    aria-label={`Role: ${roleLabel.en} | ${roleLabel.te}`}
                >
                    {roleLabel.en}
                </div>
                <div className="topbar-user" aria-label={`Logged in as ${user?.name || 'User'}`}>
                    <span className="topbar-user-name">{user?.name || 'User'}</span>
                    <span className="topbar-user-centre">{user?.anganwadiCentre || 'Anganwadi Centre'}</span>
                </div>
            </div>
        </header>
    )
}

export default TopNavbar
