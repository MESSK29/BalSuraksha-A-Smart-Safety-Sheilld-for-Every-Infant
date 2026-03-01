import React, { useState, useEffect } from 'react'
import { AlertTriangle, MapPin, User, Phone } from 'lucide-react'
import api from '../../../utils/apiConfig'

const RiskAlerts = () => {
    const [alerts, setAlerts] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            try {
                const resp = await api.get('/api/supervisor/alerts')
                if (resp.data.success) setAlerts(resp.data.alerts)
            } catch (e) { console.error(e) }
            finally { setLoading(false) }
        }
        fetchData()
    }, [])

    if (loading) return <div className="loading-bar"></div>

    return (
        <div className="page-content">
            <div className="flex flex-between align-center mb-3">
                <div className="t-section-hdr">
                    High-Risk Alert Center
                    <span className="te" style={{ marginLeft: '8px', color: '#666' }}>అధిక ప్రమాద హెచ్చరికల కేంద్రం</span>
                </div>
                {alerts.length > 0 && (
                    <div className="badge severity-high" style={{ fontSize: '0.8rem' }}>
                        {alerts.length} Active Alerts | యాక్టివ్ హెచ్చరికలు
                    </div>
                )}
            </div>

            {alerts.length === 0 ? (
                <div className="card">
                    <div className="empty-state" style={{ padding: '60px 20px' }}>
                        <AlertTriangle size={48} color="#ddd" strokeWidth={1} />
                        <p className="t-label mt-2">No high-risk alerts at this time.</p>
                        <span className="te" style={{ color: '#999' }}>ప్రస్తుతం అధిక ప్రమాద హెచ్చరికలు లేవు.</span>
                    </div>
                </div>
            ) : (
                <div className="flex flex-col flex-gap-md">
                    {/* Emergency Banner */}
                    <div className="emergency-alert" style={{ textAlign: 'center', padding: '12px' }}>
                        <AlertTriangle size={18} style={{ marginRight: '8px' }} />
                        Immediate Attention Required for {alerts.length} Child(ren)
                        <span className="te" style={{ display: 'block', fontSize: '0.85rem', marginTop: '4px' }}>
                            {alerts.length} శిశువు(ల)కు తక్షణ శ్రద్ధ అవసరం
                        </span>
                    </div>

                    {alerts.map((alert, i) => (
                        <div key={i} className="card sv-alert-card">
                            <div className="card-header" style={{ borderBottom: '2px solid #ef4444' }}>
                                <div className="flex align-center flex-gap-sm">
                                    <div style={{ width: '10px', height: '10px', backgroundColor: '#ef4444', borderRadius: '50%', animation: 'pulse 1.5s infinite' }}></div>
                                    <h4 className="card-title">{alert.childName}</h4>
                                </div>
                                <span className="badge severity-high" style={{ fontSize: '0.7rem' }}>
                                    {alert.riskLevel?.replace('_', ' ').toUpperCase()}
                                </span>
                            </div>
                            <div className="card-body">
                                <div className="grid grid-2 flex-gap-md">
                                    <div>
                                        <div className="mb-2">
                                            <span className="t-label">Risk Observation | ప్రమాద పరిశీలన</span>
                                            <p className="t-body" style={{ fontSize: '0.85rem', marginTop: '4px', color: '#ef4444' }}>{alert.riskReason}</p>
                                        </div>
                                        <div className="mb-2">
                                            <span className="t-label">Recommended Action | సిఫార్సు చర్య</span>
                                            <p className="t-body" style={{ fontSize: '0.85rem', marginTop: '4px' }}>{alert.recommendation}</p>
                                        </div>
                                    </div>
                                    <div>
                                        <div className="mb-1 flex align-center flex-gap-xs">
                                            <User size={12} color="#999" />
                                            <span className="t-label" style={{ fontSize: '0.7rem' }}>Parent | తల్లిదండ్రి</span>
                                        </div>
                                        <p className="t-mono" style={{ fontSize: '0.8rem', marginBottom: '8px' }}>{alert.parentName}</p>

                                        <div className="mb-1 flex align-center flex-gap-xs">
                                            <Phone size={12} color="#999" />
                                            <span className="t-label" style={{ fontSize: '0.7rem' }}>Contact</span>
                                        </div>
                                        <p className="t-mono" style={{ fontSize: '0.8rem', marginBottom: '8px' }}>{alert.parentMobile}</p>

                                        <div className="mb-1 flex align-center flex-gap-xs">
                                            <MapPin size={12} color="#999" />
                                            <span className="t-label" style={{ fontSize: '0.7rem' }}>Location | స్థానం</span>
                                        </div>
                                        <p style={{ fontSize: '0.8rem', marginBottom: '8px' }}>{alert.address || 'N/A'}</p>

                                        <div className="flex flex-between" style={{ borderTop: '1px solid #eee', paddingTop: '8px', marginTop: '8px' }}>
                                            <div>
                                                <span className="t-label" style={{ fontSize: '0.65rem' }}>ASSIGNED WORKER</span>
                                                <p className="t-mono" style={{ fontSize: '0.75rem' }}>{alert.assignedWorker}</p>
                                            </div>
                                            <div>
                                                <span className="t-label" style={{ fontSize: '0.65rem' }}>SCREENED ON</span>
                                                <p className="t-mono" style={{ fontSize: '0.75rem' }}>{alert.screeningDate ? new Date(alert.screeningDate).toLocaleDateString('en-IN') : '—'}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

export default RiskAlerts
