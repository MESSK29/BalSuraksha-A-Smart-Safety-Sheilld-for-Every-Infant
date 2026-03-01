import React, { useState } from 'react'
import Sidebar from './Sidebar'
import TopNavbar from './TopNavbar'
import Overview from './Overview'
import ChildRegistration from './ChildRegistration'
import ChildList from './ChildList'
import AIScreening from './AIScreening'
import EcdAnalysis from './EcdAnalysis'
import AiChatWidget from './AiChatWidget'
import MapModule from './MapModule'
import VaccineSchedule from './VaccineSchedule'
import GrowthTracking from './GrowthTracking'
import Reports from './Reports'

const WorkerDashboard = ({ user, onLogout }) => {
    const [activeView, setActiveView] = useState('overview')
    const [metricsRefresh, setMetricsRefresh] = useState(0)

    const handleNavChange = (view) => setActiveView(view)

    const renderView = () => {
        switch (activeView) {
            case 'overview': return <Overview onNavigate={handleNavChange} refreshTrigger={metricsRefresh} />
            case 'registration': return <ChildRegistration user={user} onComplete={() => { setMetricsRefresh(p => p + 1); handleNavChange('list') }} />
            case 'list': return <ChildList />
            case 'screening': return <AIScreening />
            case 'chat': return <AiChatWidget />
            case 'ecd': return <EcdAnalysis />
            case 'maps': return <MapModule />
            case 'vaccines': return <VaccineSchedule />
            case 'tracking': return <GrowthTracking />
            case 'reports': return <Reports />
            default: return <Overview onNavigate={handleNavChange} refreshTrigger={metricsRefresh} />
        }
    }

    return (
        <div className="dashboard-shell">
            <Sidebar
                activeView={activeView}
                setActiveView={handleNavChange}
                user={{ ...user, role: 'anganwadi_worker' }}
                onLogout={onLogout}
            />
            <div className="dashboard-main">
                <TopNavbar user={{ ...user, role: 'anganwadi_worker' }} activeView={activeView} />
                <div className="dashboard-content">
                    {renderView()}
                </div>
            </div>
        </div>
    )
}

export default WorkerDashboard
