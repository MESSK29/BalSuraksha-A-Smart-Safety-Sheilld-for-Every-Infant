import React, { useState, useEffect } from 'react'
import api from '../../utils/apiConfig'

const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
})

const quickActions = [
    { en: 'Register Child', te: 'శిశువు నమోదు', view: 'registration' },
    { en: 'AI Screening', te: 'AI పరిశీలన', view: 'screening' },
    { en: 'Growth Entry', te: 'ఎదుగుదల నమోదు', view: 'tracking' },
    { en: 'View Reports', te: 'నివేదికలు', view: 'reports' },
]

const Overview = ({ onNavigate, refreshTrigger }) => {
    const [metrics, setMetrics] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchMetrics = async () => {
            try {
                const role = JSON.parse(localStorage.getItem('auth'))?.user?.role
                const endpoint = role === 'parent' ? '/api/parent/metrics' : '/api/worker/metrics'
                const resp = await api.get(endpoint)
                if (resp.data.success) setMetrics(resp.data.metrics)
            } catch { /* silent */ } finally {
                setLoading(false)
            }
        }
        fetchMetrics()
    }, [refreshTrigger])

    const highRisk = metrics?.riskDistribution?.find(r => r.status === 'high_risk')?.count || 0
    const lowRisk = metrics?.riskDistribution?.find(r => r.status === 'low_risk')?.count || 0

    return (
        <div>
            {/* Date row */}
            <div className="overview-date-row">
                <div>
                    <div className="overview-title">
                        Dashboard Overview
                        <span className="te" style={{ fontFamily: 'var(--font-telugu)', fontSize: '1.2rem', color: '#555', marginLeft: '8px' }}>
                            డాష్‌బోర్డ్
                        </span>
                    </div>
                </div>
                <div className="overview-date">{today}</div>
            </div>

            {/* Loading shimmer */}
            {loading && <div className="loading-bar" style={{ marginBottom: '1rem' }} />}

            {/* KPI strip */}
            <div className="kpi-strip">
                <div className="kpi-card">
                    <div className="kpi-value">{loading ? '—' : (metrics?.totalChildren ?? 0)}</div>
                    <div className="kpi-label">Total Children</div>
                    <div className="kpi-label-te">నమోదైన పిల్లలు</div>
                </div>
                <div className="kpi-card">
                    <div className="kpi-value" style={{ color: 'var(--coral)' }}>{loading ? '—' : highRisk}</div>
                    <div className="kpi-label">High Risk</div>
                    <div className="kpi-label-te">అధిక ప్రమాదం</div>
                </div>
                <div className="kpi-card">
                    <div className="kpi-value">{loading ? '—' : (metrics?.vaccinesDue ?? 0)}</div>
                    <div className="kpi-label">Vaccines Due</div>
                    <div className="kpi-label-te">టీకాలు బకాయి</div>
                </div>
                <div className="kpi-card">
                    <div className="kpi-value" style={{ color: 'var(--teal)' }}>{loading ? '—' : lowRisk}</div>
                    <div className="kpi-label">Low Risk</div>
                    <div className="kpi-label-te">తక్కువ ప్రమాదం</div>
                </div>
            </div>

            {/* Quick actions */}
            <div className="quick-actions">
                {quickActions.map((a, i) => (
                    <button key={i} className="quick-action-btn" onClick={() => onNavigate?.(a.view)}>
                        <span className="qa-en">{a.en}</span>
                        <span className="qa-te">{a.te}</span>
                    </button>
                ))}
            </div>

            {/* Main content grid */}
            <div className="overview-grid">
                {/* Recent children table */}
                <div className="card">
                    <div className="card-header">
                        <div className="card-title">
                            Recent Registrations
                            <span className="te"> ఇటీవలి నమోదులు</span>
                        </div>
                        <button
                            className="btn btn-secondary"
                            style={{ height: '32px', padding: '0 12px', fontSize: '0.78rem' }}
                            onClick={() => onNavigate?.('list')}
                        >
                            View all | అన్నీ చూడండి
                        </button>
                    </div>
                    <div className="data-table-wrapper">
                        {!loading && metrics?.recentActivity?.length > 0 ? (
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Child Name<span className="th-te">పేరు</span></th>
                                        <th>Type<span className="th-te">రకం</span></th>
                                        <th>Date<span className="th-te">తేదీ</span></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {metrics.recentActivity
                                        .filter(act => act.type === 'registration')
                                        .map((act, i) => (
                                            <tr key={i}>
                                                <td className="td-text">{act.detail || '—'}</td>
                                                <td className="td-text">
                                                    <span className={`badge ${act.type === 'registration' ? 'badge-active' : 'badge-pending'}`}>
                                                        <span>{act.type === 'registration' ? 'Registration' : 'Screening'}</span>
                                                        <span className="badge-te">{act.type === 'registration' ? 'నమోదు' : 'పరిశీలన'}</span>
                                                    </span>
                                                </td>
                                                <td>
                                                    {new Date(act.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                                                </td>
                                            </tr>
                                        ))}
                                </tbody>
                            </table>
                        ) : (
                            <div className="empty-state">
                                No recent activity
                                <span className="te">ఇటీవలి కార్యకలాపాలు లేవు</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Activity log */}
                <div className="card">
                    <div className="card-header">
                        <div className="card-title">
                            Activity Log
                            <span className="te"> కార్యకలాప లాగ్</span>
                        </div>
                    </div>
                    <div className="activity-log">
                        {!loading && metrics?.recentActivity?.length > 0 ? (
                            metrics.recentActivity.slice(0, 8).map((act, i) => (
                                <div key={i} className="activity-item">
                                    <div className={`activity-dot ${act.type}`} />
                                    <div className="activity-body">
                                        <div className="activity-type">
                                            {act.type === 'registration' ? 'New Registration' : 'AI Screening'}
                                        </div>
                                        <div className="activity-detail">{act.detail}</div>
                                    </div>
                                    <div className="activity-time">
                                        {new Date(act.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="empty-state">
                                No records found
                                <span className="te">రికార్డులు కనుగొనబడలేదు</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Overview
