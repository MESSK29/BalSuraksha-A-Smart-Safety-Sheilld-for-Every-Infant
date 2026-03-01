import React, { useState, useEffect } from 'react'
import { Syringe, AlertTriangle, CheckCircle, Clock, Eye } from 'lucide-react'
import api from '../../../utils/apiConfig'

const ParentVaccineTracker = () => {
    const [vaccines, setVaccines] = useState([])
    const [alerts, setAlerts] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetch = async () => {
            try {
                const resp = await api.get('/api/parent/vaccines')
                if (resp.data.success) {
                    setVaccines(resp.data.vaccines || [])
                    setAlerts(resp.data.alerts || [])
                }
            } catch (e) {
                console.error(e)
            } finally {
                setLoading(false)
            }
        }
        fetch()
    }, [])

    if (loading) return <div className="loading-bar"></div>

    const completed = vaccines.filter(v => v.status === 'completed')
    const pending = vaccines.filter(v => v.status === 'pending')
    const overdueAlerts = alerts.filter(a => a.type === 'overdue')
    const dueSoonAlerts = alerts.filter(a => a.type === 'due_soon')

    return (
        <div className="page-content">
            <div className="t-section-hdr mb-2">
                Immunization Tracker
                <span className="te" style={{ marginLeft: '8px', color: '#666' }}>టీకా ట్రాకర్</span>
            </div>

            {/* ALERT BANNERS */}
            {overdueAlerts.length > 0 && (
                <div className="emergency-alert mb-1">
                    <div className="flex flex-gap-sm align-center">
                        <AlertTriangle size={18} />
                        <span className="t-body">
                            <strong>OVERDUE:</strong> {overdueAlerts[0].vaccine} for {overdueAlerts[0].child} - Due: {overdueAlerts[0].dueDate}
                            <br />
                            <span className="te">గడువు దాటిన టీకా: {overdueAlerts[0].vaccine}</span>
                        </span>
                    </div>
                </div>
            )}

            {dueSoonAlerts.length > 0 && (
                <div className="form-message warning mb-2" style={{ borderLeft: '3px solid #f59e0b', padding: '12px' }}>
                    <div className="flex flex-gap-sm align-center">
                        <Clock size={18} color="#f59e0b" />
                        <span className="t-body">
                            <strong>DUE SOON:</strong> {dueSoonAlerts[0].vaccine} - Due: {dueSoonAlerts[0].dueDate}
                            <br />
                            <span className="te">రాబోయే టీకా: {dueSoonAlerts[0].vaccine}</span>
                        </span>
                    </div>
                </div>
            )}

            {/* KPI STRIP */}
            <div className="kpi-strip mb-2">
                <div className="kpi-card">
                    <span className="kpi-label">Completed | పూర్తయింది</span>
                    <span className="kpi-value" style={{ color: 'var(--teal)' }}>{completed.length}</span>
                    <span className="kpi-label-te">మొత్తం టీకాలు</span>
                </div>
                <div className="kpi-card">
                    <span className="kpi-label">Pending | పెండింగ్</span>
                    <span className="kpi-value">{pending.length}</span>
                    <span className="kpi-label-te">రాబోయేవి</span>
                </div>
                <div className="kpi-card">
                    <span className="kpi-label">Overdue | గడువు దాటినవి</span>
                    <span className="kpi-value" style={{ color: 'var(--coral)' }}>{overdueAlerts.length}</span>
                    <span className="kpi-label-te">అత్యవసరం</span>
                </div>
            </div>

            {/* VACCINE TABLE */}
            {vaccines.length === 0 ? (
                <div className="empty-state card">
                    <Syringe size={48} />
                    <p>No vaccination schedules found.</p>
                    <span className="te">రికార్డులు లేవు.</span>
                </div>
            ) : (
                <div className="card p-0 overflow-hidden">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>VACCINE NAME | టీకా పేరు</th>
                                <th>DUE DATE | గడువు</th>
                                <th>COMPLETED | పూర్తయిన తేదీ</th>
                                <th>STATUS | స్థితి</th>
                                <th style={{ textAlign: 'right' }}>DOCS | పత్రం</th>
                            </tr>
                        </thead>
                        <tbody>
                            {vaccines.map((v, i) => {
                                const isOverdue = v.status === 'pending' && v.due_date < new Date().toISOString().split('T')[0]
                                return (
                                    <tr key={v.id || i}>
                                        <td>
                                            <div className="flex flex-col">
                                                <span className="t-label" style={{ color: 'var(--text-on-light)' }}>{v.vaccine_name}</span>
                                                <span className="te" style={{ fontSize: '0.75rem' }}>{v.vaccine_name_te || ''}</span>
                                            </div>
                                        </td>
                                        <td className="t-mono">{v.due_date.toUpperCase()}</td>
                                        <td className="t-mono">{v.completion_date || '--'}</td>
                                        <td>
                                            <span className={`badge ${v.status === 'completed' ? 'severity-low' : isOverdue ? 'severity-high' : 'severity-medium'}`}>
                                                {v.status === 'completed' ? 'COMPLETED' : isOverdue ? 'OVERDUE' : 'PENDING'}
                                            </span>
                                        </td>
                                        <td style={{ textAlign: 'right' }}>
                                            {v.proof_url ? (
                                                <button className="btn btn-secondary btn-sm" onClick={() => window.open(v.proof_url, '_blank')}>
                                                    <Eye size={12} />
                                                </button>
                                            ) : '--'}
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    )
}

export default ParentVaccineTracker
