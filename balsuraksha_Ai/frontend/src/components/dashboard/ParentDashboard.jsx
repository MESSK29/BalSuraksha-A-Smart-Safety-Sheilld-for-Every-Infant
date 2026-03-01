import React, { useState } from 'react'
import ParentSidebar from './parent/ParentSidebar'
import ParentTopNavbar from './parent/ParentTopNavbar'
import ParentOverview from './parent/ParentOverview'
import ParentScreeningReports from './parent/ParentScreeningReports'
import ParentGrowthTracking from './parent/ParentGrowthTracking'
import ParentVaccineTracker from './parent/ParentVaccineTracker'
import ParentReferrals from './parent/ParentReferrals'
import ParentChildProfile from './parent/ParentChildProfile'
import ParentDietPlan from './parent/ParentDietPlan'
import ParentSettings from './parent/ParentSettings'
import ParentArchives from './parent/ParentArchives'
import AIScreening from './AIScreening'
import AiChatWidget from './AiChatWidget'

const ParentDashboard = ({ user, onLogout }) => {
    const [activeView, setActiveView] = useState('overview')
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

    const handleNavChange = (view) => {
        setActiveView(view)
        setMobileMenuOpen(false)
    }

    const renderView = () => {
        switch (activeView) {
            case 'overview': return <ParentOverview onNavigate={handleNavChange} />
            case 'ai-screening': return <AIScreening />
            case 'screening-reports': return <ParentScreeningReports />
            case 'growth-tracking': return <ParentGrowthTracking />
            case 'vaccines': return <ParentVaccineTracker />
            case 'referrals': return <ParentReferrals />
            case 'profile': return <ParentChildProfile />
            case 'diet': return <ParentDietPlan />
            case 'archives': return <ParentArchives />
            case 'settings': return <ParentSettings />
            case 'chat': return <AiChatWidget />
            default: return <ParentOverview onNavigate={handleNavChange} />
        }
    }

    return (
        <div className="dashboard-shell parent-dashboard-layout">
            <ParentSidebar
                activeView={activeView}
                setActiveView={handleNavChange}
                user={user}
                onLogout={onLogout}
            />

            <main className="dashboard-main">
                <ParentTopNavbar
                    user={user}
                    onLogout={onLogout}
                    activeView={activeView}
                    onMobileToggle={() => setMobileMenuOpen(!mobileMenuOpen)}
                />

                <div className="dashboard-content">
                    {renderView()}
                </div>
            </main>
        </div>
    )
}

export default ParentDashboard
