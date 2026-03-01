import React, { useState, useEffect } from 'react'
import { Brain, Calendar, ShieldAlert, Activity, ChevronRight, FileText } from 'lucide-react'
import api from '../../../utils/apiConfig'

const ParentOverview = ({ onNavigate }) => {
    const [data, setData] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchOverview = async () => {
            try {
                const resp = await api.get('/api/parent/overview')
                if (resp.data.success) setData(resp.data)
            } catch (e) {
                console.error('Overview fetch error', e)
            } finally {
                setLoading(false)
            }
        }
        fetchOverview()
    }, [])

    if (loading) return <div className="loading-bar"></div>

    const child = data?.child
    const screening = data?.latestScreening
    const vaccineSummary = data?.vaccineSummary || {}
    const growthStatus = data?.growthStatus || 'NORMAL'
    const notifications = data?.notifications || []

    return (
        <div className="page-content">
            <div className="overview-date-row">
                <div className="t-section-hdr">
                    Child Health Summary
                    <span className="te" style={{ marginLeft: '8px', color: '#666' }}>శిశు ఆరోగ్య సారాంశం</span>
                </div>
                <div className="overview-date">{new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase()}</div>
            </div>

            {/* KPI STRIP */}
            <div className="kpi-strip">
                <div className="kpi-card" onClick={() => onNavigate('profile')}>
                    <span className="kpi-label">Risk Level | ప్రమాదం</span>
                    <span className="kpi-value" style={{ color: child?.status === 'high_risk' ? 'var(--coral)' : 'var(--teal)' }}>
                        {child?.status?.split('_')[0].toUpperCase() || 'LOW'}
                    </span>
                    <span className="kpi-label-te">ప్రస్తుత స్థితి</span>
                </div>
                <div className="kpi-card" onClick={() => onNavigate('growth-tracking')}>
                    <span className="kpi-label">Growth | ఎదుగుదల</span>
                    <span className="kpi-value">{growthStatus.toUpperCase()}</span>
                    <span className="kpi-label-te">ఎదుగుదల స్థితి</span>
                </div>
                <div className="kpi-card" onClick={() => onNavigate('vaccines')}>
                    <span className="kpi-label">Vaccination | టీకాలు</span>
                    <span className="kpi-value">{vaccineSummary.completed || 0}/{(vaccineSummary.completed || 0) + (vaccineSummary.pending || 0)}</span>
                    <span className="kpi-label-te">పూర్తయిన టీకాలు</span>
                </div>
                <div className="kpi-card">
                    <span className="kpi-label">Age | వయస్సు</span>
                    <span className="kpi-value">{child?.age || 'N/A'}</span>
                    <span className="kpi-label-te">శిశువు వయస్సు</span>
                </div>
            </div>

            <div className="overview-grid">
                {/* LEFT: Latest Report & Alerts */}
                <div className="flex flex-col flex-gap-md">
                    <div className="card">
                        <div className="card-header">
                            <h3 className="card-title">
                                Latest Analysis
                                <span className="te">తాజా విశ్లేషణ</span>
                            </h3>
                            <Brain size={18} color="var(--teal)" />
                        </div>
                        <div className="card-body">
                            {screening ? (
                                <div className="flex flex-col flex-gap-sm">
                                    <div className="flex flex-between">
                                        <span className="t-label">Assessment Report (నివేదిక)</span>
                                        <span className="t-data">{new Date(screening.created_at).toLocaleDateString('en-IN')}</span>
                                    </div>
                                    <p className="t-body mt-1" style={{ color: 'var(--text-on-light)' }}>
                                        {screening.assessment?.summary || "Health screening successfully processed by AI."}
                                    </p>
                                    <div className="recommendation-box mt-1">
                                        <h4 className="t-label" style={{ color: 'var(--teal)' }}>Recommendation | సిఫార్సు</h4>
                                        <p className="t-body" style={{ fontSize: '0.85rem' }}>{screening.assessment?.recommendation || "Follow up with your local health worker."}</p>
                                    </div>
                                    <div className="flex flex-gap-sm mt-2">
                                        <button className="btn btn-primary" onClick={() => onNavigate('screening-reports')}>
                                            View Full History
                                        </button>
                                        <button className="btn btn-secondary" onClick={() => {
                                            if (child?.id) window.open(`${api.defaults.baseURL}/api/parent/reports/pdf/${child.id}`, '_blank')
                                        }}>
                                            Download PDF
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="empty-state">
                                    <FileText size={48} />
                                    <p>No reports generated yet.</p>
                                    <span className="te">ఇంకా నివేదికలు లేవు.</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {notifications.length > 0 && (
                        <div className="card">
                            <div className="card-header" style={{ borderBottomColor: 'var(--coral)' }}>
                                <h3 className="card-title">
                                    Active Alerts
                                    <span className="te">హెచ్చరికలు</span>
                                </h3>
                                <ShieldAlert size={18} color="var(--coral)" />
                            </div>
                            <div className="card-body">
                                <div className="flex flex-col flex-gap-sm">
                                    {notifications.map((n, i) => (
                                        <div key={i} className="form-message error">
                                            <span className="t-body">{n.message}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* RIGHT: Quick Actions & Info */}
                <div className="flex flex-col flex-gap-md">
                    <div className="card">
                        <div className="card-header">
                            <h3 className="card-title">Navigation | నావిగేషన్</h3>
                        </div>
                        <div className="card-body p-0">
                            {[
                                { id: 'chat', en: 'AI Assistant', te: 'AI సహాయకుడు' },
                                { id: 'vaccines', en: 'Vaccine Calendar', te: 'టీకా క్యాలెండర్' },
                                { id: 'diet', en: 'Nutrition Guide', te: 'ఆహార ప్రణాళిక' }
                            ].map(qa => (
                                <button key={qa.id} className="quick-action-btn w-full" style={{ borderBottom: '1px solid var(--border-light)' }} onClick={() => onNavigate(qa.id)}>
                                    <div className="flex flex-between w-full">
                                        <div className="flex flex-col text-left">
                                            <span className="qa-en">{qa.en}</span>
                                            <span className="qa-te">{qa.te}</span>
                                        </div>
                                        <ChevronRight size={16} color="var(--teal)" />
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="card">
                        <div className="card-body">
                            <div className="flex flex-col text-center">
                                <span className="t-label">Need Help? | సహాయం కావాలా?</span>
                                <p className="t-body mt-1" style={{ fontSize: '0.8rem' }}>
                                    Contact your nearest Anganwadi centre for medical assistance.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ParentOverview
