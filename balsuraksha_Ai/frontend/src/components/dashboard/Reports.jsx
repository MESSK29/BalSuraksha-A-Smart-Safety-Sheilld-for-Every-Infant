import React, { useState } from 'react'
import { useChild } from '../../contexts/ChildContext'
import { API_BASE } from '../../utils/apiConfig'
import { useToast } from '../../utils/ToastContext'

const reportTypes = [
    {
        id: 'centre-export',
        en: 'Centre Data Export',
        te: 'కేంద్రం డేటా ఎగుమతి',
        desc: 'Export all child records for your centre as Excel spreadsheet.',
        descTe: 'మీ కేంద్రం యొక్క శిశు రికార్డులను Excel లో ఎగుమతి చేయండి.',
        btnEn: 'Download Report',
        btnTe: 'నివేదిక డౌన్లోడ్',
        action: 'export-children'
    },
    {
        id: 'screening-report',
        en: 'AI Screening Summary',
        te: 'AI స్క్రీనింగ్ సారాంశం',
        desc: 'Summary of all AI screening results including risk classifications.',
        descTe: 'అన్ని AI స్క్రీనింగ్ ఫలితాల సారాంశం.',
        btnEn: 'Download Report',
        btnTe: 'నివేదిక డౌన్లోడ్',
        action: 'export-screening'
    }
]

const Reports = () => {
    const toast = useToast()
    const { children, loading } = useChild()
    const [downloading, setDownloading] = useState(null)

    const downloadPdf = (childId) => {
        const auth = JSON.parse(localStorage.getItem('auth'))
        if (!auth?.token) return
        window.open(`${API_BASE}/api/worker/reports/pdf/${childId}?token=${auth.token}`, '_blank')
        toast.info('Generating PDF health report... | PDF నివేదిక సిద్ధమవుతోంది...')
    }

    const handleExport = (action) => {
        const auth = JSON.parse(localStorage.getItem('auth'))
        if (!auth?.token) return

        let endpoint = ''
        let message = ''

        if (action === 'export-children') {
            endpoint = '/api/worker/reports/export'
            message = 'Exporting centre data... | కేంద్రం డేటా ఎగుమతి అవుతోంది...'
        } else if (action === 'export-screening') {
            endpoint = '/api/worker/reports/screening-summary'
            message = 'Exporting screening summary... | స్క్రీనింగ్ సారాంశం ఎగుమతి అవుతోంది...'
        }

        window.open(`${API_BASE}${endpoint}?token=${auth.token}`, '_blank')
        toast.info(message)
    }

    return (
        <div>
            {/* Header */}
            <div className="flex-between mb-3">
                <div className="t-section-hdr">
                    Reports
                    <span className="te" style={{ fontFamily: 'var(--font-telugu)', fontSize: '1.1rem', color: '#555', marginLeft: '8px' }}>
                        నివేదికలు
                    </span>
                </div>
            </div>

            {/* Loading */}
            {loading && <div className="loading-bar mb-2" />}

            {/* Report cards */}
            <div className="reports-grid mb-3">
                {reportTypes.map(r => (
                    <div key={r.id} className="report-card">
                        <div>
                            <div className="report-name">
                                {r.en}
                                <span className="te"> {r.te}</span>
                            </div>
                            <div className="report-meta" style={{ marginTop: '0.4rem' }}>{r.desc}</div>
                            <div className="report-meta te" style={{ fontFamily: 'var(--font-telugu)', marginTop: '2px' }}>{r.descTe}</div>
                        </div>
                        <button className="btn btn-secondary" onClick={() => handleExport(r.action)}>
                            <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', lineHeight: 1.3 }}>
                                {r.btnEn}
                                <span style={{ fontFamily: 'var(--font-telugu)', fontSize: '0.72rem', opacity: 0.7 }}>{r.btnTe}</span>
                            </span>
                        </button>
                    </div>
                ))}
            </div>

            {/* Individual child reports */}
            <div className="card">
                <div className="card-header">
                    <div className="card-title">
                        Individual Child Reports
                        <span className="te"> వ్యక్తిగత శిశు నివేదికలు</span>
                    </div>
                    <div className="t-label" style={{ color: 'var(--text-muted)' }}>
                        {children.length} children | {children.length} పిల్లలు
                    </div>
                </div>
                <div className="data-table-wrapper">
                    {children.length > 0 ? (
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Child Name<span className="th-te">పేరు</span></th>
                                    <th>Status<span className="th-te">స్థితి</span></th>
                                    <th>Date of Birth<span className="th-te">పుట్టిన తేదీ</span></th>
                                    <th>Download<span className="th-te">డౌన్లోడ్</span></th>
                                </tr>
                            </thead>
                            <tbody>
                                {children.map(child => (
                                    <tr key={child.id}>
                                        <td className="td-text" style={{ fontWeight: 500 }}>{child.name}</td>
                                        <td>
                                            <span className={`badge ${child.status === 'low_risk' ? 'badge-active' : child.status === 'high_risk' ? 'badge-pending' : 'badge-inactive'}`}>
                                                <span>{child.status === 'low_risk' ? 'Low Risk' : child.status === 'high_risk' ? 'High Risk' : 'Pending'}</span>
                                                <span className="badge-te">{child.status === 'low_risk' ? 'తక్కువ ప్రమాదం' : child.status === 'high_risk' ? 'అధిక ప్రమాదం' : 'పెండింగ్'}</span>
                                            </span>
                                        </td>
                                        <td>
                                            {child.date_of_birth
                                                ? new Date(child.date_of_birth).toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' })
                                                : '—'}
                                        </td>
                                        <td>
                                            <button
                                                className="btn btn-secondary"
                                                style={{ height: '30px', padding: '0 12px', fontSize: '0.75rem' }}
                                                onClick={() => downloadPdf(child.id)}
                                                aria-label={`Download report for ${child.name} | నివేదిక డౌన్లోడ్`}
                                                disabled={downloading === child.id}
                                            >
                                                Download Report
                                                <span style={{ display: 'block', fontFamily: 'var(--font-telugu)', fontSize: '0.68rem', opacity: 0.7 }}>నివేదిక డౌన్లోడ్</span>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div className="empty-state">
                            No child records available
                            <span className="te">శిశువుల రికార్డులు అందుబాటులో లేవు</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Footer note */}
            <div style={{ marginTop: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-body)' }}>
                Authorized Signatory | అధికృత సంతకం — BalSuraksha Decision Support System
            </div>
        </div>
    )
}

export default Reports
