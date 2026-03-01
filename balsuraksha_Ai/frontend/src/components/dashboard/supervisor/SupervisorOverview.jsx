import React, { useState, useEffect } from 'react'
import { Users, Baby, AlertTriangle, Activity, ShieldCheck, Clock, Building2 } from 'lucide-react'
import api from '../../../utils/apiConfig'

const KPI = ({ label, labelTe, value, icon: Icon, color, delay }) => (
    <div className="sv-kpi" style={{ animationDelay: `${delay}ms` }}>
        <div className="sv-kpi-icon" style={{ backgroundColor: color || 'var(--teal)' }}>
            <Icon size={18} color="#fff" />
        </div>
        <div className="sv-kpi-data">
            <span className="sv-kpi-value t-mono">{value ?? '—'}</span>
            <span className="sv-kpi-label">{label}</span>
            <span className="sv-kpi-label-te">{labelTe}</span>
        </div>
    </div>
)

const SupervisorOverview = () => {
    const [data, setData] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            try {
                const resp = await api.get('/api/supervisor/overview')
                if (resp.data.success) setData(resp.data.overview)
            } catch (error) { console.error(error) }
            finally { setLoading(false) }
        }
        fetchData()
    }, [])

    if (loading) return <div className="loading-bar"></div>

    return (
        <div className="page-content">
            <div className="t-section-hdr mb-3">
                Supervisor Command Center
                <span className="te" style={{ marginLeft: '8px', color: '#666' }}>సూపర్వైజర్ కమాండ్ సెంటర్</span>
            </div>

            <div className="sv-kpi-grid mb-3">
                <KPI label="Anganwadi Workers" labelTe="అంగన్‌వాడీ వర్కర్లు" value={data?.totalWorkers} icon={Users} color="#49C5B6" delay={0} />
                <KPI label="Total Children" labelTe="మొత్తం శిశువులు" value={data?.totalChildren} icon={Baby} color="#49C5B6" delay={60} />
                <KPI label="High Risk" labelTe="అధిక ప్రమాదం" value={data?.highRisk} icon={AlertTriangle} color="#ef4444" delay={120} />
                <KPI label="Medium Risk" labelTe="మధ్యస్థ ప్రమాదం" value={data?.mediumRisk} icon={Activity} color="#f59e0b" delay={180} />
                <KPI label="Low Risk" labelTe="తక్కువ ప్రమాదం" value={data?.lowRisk} icon={ShieldCheck} color="#22c55e" delay={240} />
                <KPI label="Pending Screenings" labelTe="పెండింగ్ స్క్రీనింగ్‌లు" value={data?.pendingScreenings} icon={Clock} color="#8b5cf6" delay={300} />
                <KPI label="Screened (Month)" labelTe="ఈ నెల స్క్రీనింగ్" value={data?.screeningsThisMonth} icon={Activity} color="#0ea5e9" delay={360} />
            </div>

            <div className="grid grid-3 flex-gap-md">
                <div className="card">
                    <div className="card-header">
                        <h4 className="card-title">Vaccination Summary</h4>
                    </div>
                    <div className="card-body">
                        <div className="flex flex-between mb-1">
                            <span className="t-label">Completed | పూర్తయింది</span>
                            <span className="t-mono" style={{ color: '#22c55e' }}>{data?.vaccinesCompleted || 0}</span>
                        </div>
                        <div className="flex flex-between">
                            <span className="t-label">Pending | పెండింగ్</span>
                            <span className="t-mono" style={{ color: '#f59e0b' }}>{data?.vaccinesPending || 0}</span>
                        </div>
                    </div>
                </div>
                <div className="card">
                    <div className="card-header">
                        <h4 className="card-title">Active Centres</h4>
                    </div>
                    <div className="card-body">
                        <span className="t-mono" style={{ fontSize: '2rem', color: 'var(--teal)' }}>{data?.totalCentres || 0}</span>
                        <p className="t-label mt-1">Anganwadi Centres Reporting | నివేదించే కేంద్రాలు</p>
                    </div>
                </div>
                <div className="card" style={{ borderLeft: '4px solid #ef4444' }}>
                    <div className="card-header">
                        <h4 className="card-title" style={{ color: '#ef4444' }}>Alert Status</h4>
                    </div>
                    <div className="card-body">
                        <span className="t-mono" style={{ fontSize: '2rem', color: '#ef4444' }}>{data?.highRisk || 0}</span>
                        <p className="t-label mt-1">Children Needing Immediate Attention | తక్షణ శ్రద్ధ అవసరం</p>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default SupervisorOverview
