import React from 'react'
import { FileText, Download, FileSpreadsheet } from 'lucide-react'
import api from '../../../utils/apiConfig'

const reports = [
    {
        en: 'PHC Health Summary Report',
        te: 'PHC ఆరోగ్య సారాంశ నివేదిక',
        desc: 'Complete health overview of all children under PHC jurisdiction including risk distribution and vaccination coverage.',
        descTe: 'PHC అధికార పరిధిలోని అన్ని శిశువుల ఆరోగ్య సారాంశం.',
        format: 'PDF',
        icon: FileText
    },
    {
        en: 'Worker Performance Report',
        te: 'వర్కర్ పనితీరు నివేదిక',
        desc: 'Detailed performance metrics for all Anganwadi workers including screening counts, accuracy, and timeliness.',
        descTe: 'అన్ని అంగన్‌వాడీ వర్కర్ల పనితీరు వివరాలు.',
        format: 'PDF',
        icon: FileText
    },
    {
        en: 'High Risk Children List',
        te: 'అధిక ప్రమాద శిశువుల జాబితా',
        desc: 'Priority list of all children flagged as high-risk by AI screening with recommended actions.',
        descTe: 'AI స్క్రీనింగ్ ద్వారా అధిక ప్రమాదంగా గుర్తించబడిన శిశువుల జాబితా.',
        format: 'Excel',
        icon: FileSpreadsheet
    },
    {
        en: 'Monthly Screening Report',
        te: 'నెలవారీ స్క్రీనింగ్ నివేదిక',
        desc: 'Month-wise breakdown of screenings conducted, risk levels detected, and coverage percentages.',
        descTe: 'నెలవారీ స్క్రీనింగ్ వివరాలు మరియు కవరేజ్ శాతాలు.',
        format: 'PDF',
        icon: FileText
    }
]

const SupervisorReports = () => {
    const handleDownload = async (reportType) => {
        try {
            const resp = await api.get('/api/worker/reports/export', { responseType: 'blob' })
            const url = window.URL.createObjectURL(new Blob([resp.data]))
            const link = document.createElement('a')
            link.href = url
            link.setAttribute('download', `${reportType.replace(/\s+/g, '_')}_Report.xlsx`)
            document.body.appendChild(link)
            link.click()
            link.remove()
            window.URL.revokeObjectURL(url)
        } catch (e) {
            console.error('Download failed:', e)
        }
    }

    return (
        <div className="page-content">
            <div className="t-section-hdr mb-3">
                Government Reports & Export
                <span className="te" style={{ marginLeft: '8px', color: '#666' }}>ప్రభుత్వ నివేదికలు & ఎగుమతి</span>
            </div>

            <div className="card mb-3" style={{ borderLeft: '4px solid var(--teal)' }}>
                <div className="card-body" style={{ padding: '12px 16px' }}>
                    <span className="t-label" style={{ fontSize: '0.7rem', letterSpacing: '1px' }}>OFFICIAL DOCUMENT STANDARDS | అధికారిక పత్ర ప్రమాణాలు</span>
                    <p className="t-body" style={{ fontSize: '0.8rem', marginTop: '4px', color: '#555' }}>
                        All reports follow Government of India ICDS reporting format with official headers and verified data signatures.
                    </p>
                </div>
            </div>

            <div className="grid grid-2 flex-gap-md">
                {reports.map((r, i) => {
                    const IconComp = r.icon
                    return (
                        <div key={i} className="card">
                            <div className="card-header">
                                <div className="flex align-center flex-gap-sm">
                                    <IconComp size={16} color="var(--teal)" />
                                    <h4 className="card-title">{r.en}</h4>
                                </div>
                                <span className="badge" style={{ backgroundColor: r.format === 'PDF' ? '#fef2f2' : '#f0fdf4', color: r.format === 'PDF' ? '#ef4444' : '#22c55e', fontSize: '0.65rem', border: `1px solid ${r.format === 'PDF' ? '#fecaca' : '#bbf7d0'}` }}>
                                    {r.format}
                                </span>
                            </div>
                            <div className="card-body">
                                <span className="te" style={{ fontSize: '0.8rem', color: '#888' }}>{r.te}</span>
                                <p className="t-body" style={{ fontSize: '0.8rem', marginTop: '8px', color: '#555' }}>{r.desc}</p>
                                <p className="te" style={{ fontSize: '0.72rem', color: '#aaa', marginTop: '4px' }}>{r.descTe}</p>
                                <div className="divider mt-2 mb-2"></div>
                                <button className="btn btn-secondary btn-sm" onClick={() => handleDownload(r.en)}>
                                    <Download size={12} style={{ marginRight: '6px' }} />
                                    Download Report | నివేదిక డౌన్‌లోడ్
                                </button>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

export default SupervisorReports
