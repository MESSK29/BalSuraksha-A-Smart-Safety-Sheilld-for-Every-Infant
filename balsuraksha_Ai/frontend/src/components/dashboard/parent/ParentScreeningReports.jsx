import React, { useState, useEffect } from 'react'
import { Brain, Calendar, Download, Eye, AlertTriangle, FileText, ChevronLeft } from 'lucide-react'
import api from '../../../utils/apiConfig'

const ParentScreeningReports = () => {
    const [screenings, setScreenings] = useState([])
    const [loading, setLoading] = useState(true)
    const [selectedScreening, setSelectedScreening] = useState(null)

    useEffect(() => {
        const fetch = async () => {
            try {
                const resp = await api.get('/api/parent/screenings')
                if (resp.data.success) setScreenings(resp.data.screenings || [])
            } catch (e) {
                console.error(e)
            } finally {
                setLoading(false)
            }
        }
        fetch()
    }, [])

    if (loading) return <div className="loading-bar"></div>

    if (selectedScreening) {
        const s = selectedScreening
        const assessment = s.assessment || {}
        return (
            <div className="page-content">
                <div className="flex flex-between mb-2">
                    <button className="btn btn-secondary" onClick={() => setSelectedScreening(null)}>
                        <ChevronLeft size={14} className="mr-1" />
                        Back to List | వెనుకకు
                    </button>
                    <button className="btn btn-primary" onClick={() => {
                        if (s.child_id) window.open(`${api.defaults.baseURL}/api/parent/reports/pdf/${s.child_id}`, '_blank')
                    }}>
                        <Download size={14} className="mr-1" />
                        Download PDF | డౌన్‌లోడ్
                    </button>
                </div>

                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">
                            Detailed Analysis Report
                            <span className="te">వివరణాత్మక నివేదిక</span>
                        </h3>
                        <Brain size={18} color="var(--teal)" />
                    </div>
                    <div className="card-body">
                        <div className="grid grid-2 flex-gap-md mb-2">
                            <div className="flex flex-col">
                                <span className="t-label">Screening Date | తేదీ</span>
                                <span className="t-data">{new Date(s.created_at).toLocaleDateString('en-IN')}</span>
                            </div>
                            <div className="flex flex-col">
                                <span className="t-label">Risk Category | ప్రమాదం</span>
                                <span className={`badge ${s.risk_level === 'high_risk' ? 'severity-high' : 'severity-low'}`}>
                                    {s.risk_level?.split('_')[0].toUpperCase()}
                                </span>
                            </div>
                            <div className="flex flex-col">
                                <span className="t-label">Measured Height | ఎత్తు</span>
                                <span className="t-data">{s.height ? `${s.height} CM` : '--'}</span>
                            </div>
                            <div className="flex flex-col">
                                <span className="t-label">Measured Weight | బరువు</span>
                                <span className="t-data">{s.weight ? `${s.weight} KG` : '--'}</span>
                            </div>
                        </div>

                        <div className="divider mb-2"></div>

                        <div className="flex flex-col flex-gap-sm mb-2">
                            <h4 className="t-label" style={{ color: 'var(--teal)' }}>Clinical Summary | సారాంశం</h4>
                            <p className="t-body">{assessment.summary || "Health screening successfully processed by AI."}</p>
                        </div>

                        {assessment.conditions && (
                            <div className="flex flex-col flex-gap-sm mb-2">
                                <h4 className="t-label">Possible Observations | పరిశీలనలు</h4>
                                <p className="t-body" style={{ color: 'var(--text-on-light)' }}>
                                    {Array.isArray(assessment.conditions) ? assessment.conditions.join(', ') : assessment.conditions}
                                </p>
                            </div>
                        )}

                        <div className="recommendation-box mb-2">
                            <h4 className="t-label" style={{ color: 'var(--teal)' }}>Recommended Actions | సిఫార్సు చర్యలు</h4>
                            <p className="t-body">{assessment.recommendation || "Maintain regular health check-ups and follow the prescribed immunization schedule."}</p>
                        </div>

                        <div className="emergency-alert mt-2" style={{ padding: '12px', background: 'rgba(0,0,0,0.05)', animation: 'none' }}>
                            <div className="flex flex-gap-sm align-center">
                                <AlertTriangle size={18} color="var(--coral)" />
                                <span className="t-body" style={{ fontSize: '0.75rem', color: '#666' }}>
                                    <strong>DISCLAIMER:</strong> This is an AI-generated screening support tool and does not constitute a clinical diagnosis. Always consult a qualified medical professional.
                                    <br />
                                    <span className="te">ఇది కేవలం AI ఆధారిత విశ్లేషణ మాత్రమే. వైద్య నిర్ధారణ కోసం డాక్టర్‌ను సంప్రదించండి.</span>
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="page-content">
            <div className="t-section-hdr mb-2">
                Health History
                <span className="te" style={{ marginLeft: '8px', color: '#666' }}>ఆరోగ్య చరిత్ర</span>
            </div>

            {screenings.length === 0 ? (
                <div className="empty-state card">
                    <FileText size={48} />
                    <p>No screening reports found.</p>
                    <span className="te">ఇంకా నివేదికలు లేవు.</span>
                </div>
            ) : (
                <div className="card p-0 overflow-hidden">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>DATE | తేదీ</th>
                                <th>RISK | ప్రమాదం</th>
                                <th>SUMMARY | సారాంశం</th>
                                <th style={{ textAlign: 'right' }}>ACTIONS | చర్యలు</th>
                            </tr>
                        </thead>
                        <tbody>
                            {screenings.map((s, i) => (
                                <tr key={s.id || i}>
                                    <td className="t-mono">{new Date(s.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase()}</td>
                                    <td>
                                        <span className={`badge ${s.risk_level === 'high_risk' ? 'severity-high' : 'severity-low'}`}>
                                            {s.risk_level?.split('_')[0].toUpperCase()}
                                        </span>
                                    </td>
                                    <td className="t-body" style={{ fontSize: '0.85rem', opacity: 0.8 }}>
                                        {s.assessment?.summary?.substring(0, 60) || 'Routine assessment'}...
                                    </td>
                                    <td style={{ textAlign: 'right' }}>
                                        <div className="flex flex-gap-sm flex-end">
                                            <button className="btn btn-secondary btn-sm" onClick={() => setSelectedScreening(s)}>
                                                <Eye size={12} className="mr-1" />
                                                VIEW
                                            </button>
                                            <button className="btn btn-secondary btn-sm" onClick={() => {
                                                if (s.child_id) window.open(`${api.defaults.baseURL}/api/parent/reports/pdf/${s.child_id}`, '_blank')
                                            }}>
                                                <Download size={12} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    )
}

export default ParentScreeningReports
