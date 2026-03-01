import React, { useState, useEffect } from 'react'
import api from '../../../utils/apiConfig'
import { FileText, Download, Calendar, User } from 'lucide-react'

const ParentArchives = () => {
    const [reports, setReports] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchArchives = async () => {
            try {
                const response = await api.get('/api/parent/archived-reports')
                if (response.data.success) {
                    setReports(response.data.reports)
                }
            } catch (error) {
                console.error('Error fetching archives:', error)
            } finally {
                setLoading(false)
            }
        }
        fetchArchives()
    }, [])

    if (loading) return <div className="loading-bar" />

    return (
        <div className="archives-container">
            <div className="t-section-hdr mb-3">
                Graduation & Past Reports
                <span className="te" style={{ fontFamily: 'var(--font-telugu)', fontSize: '1.1rem', color: '#555', marginLeft: '8px' }}>
                    గ్రాడ్యుయేషన్ & గత నివేదికలు
                </span>
            </div>

            {reports.length === 0 ? (
                <div className="empty-state card py-5">
                    <FileText size={48} className="mb-2" style={{ opacity: 0.2 }} />
                    <p>No archived reports yet. Reports are generated when a child turns 6 years old.</p>
                    <p className="te">ఇంకా ఆర్కైవ్ చేసిన నివేదికలు లేవు. శిశువుకు 6 ఏళ్లు నిండినప్పుడు నివేదికలు రూపొందించబడతాయి.</p>
                </div>
            ) : (
                <div className="reports-grid">
                    {reports.map((report) => (
                        <div key={report.id} className="card report-card p-3 mb-3">
                            <div className="flex-between align-start">
                                <div>
                                    <div className="flex align-center mb-1">
                                        <User size={18} className="mr-2 text-primary" />
                                        <h3 style={{ margin: 0, fontSize: '1.2rem' }}>{report.child_name}</h3>
                                    </div>
                                    <div className="flex align-center text-muted mb-2" style={{ fontSize: '0.85rem' }}>
                                        <Calendar size={14} className="mr-1" />
                                        <span>Graduated on: {new Date(report.graduation_date).toLocaleDateString()}</span>
                                    </div>
                                    <p style={{ fontSize: '0.9rem', color: '#666' }}>
                                        Full health records from 0 to 6 years archived.
                                    </p>
                                </div>
                                <button
                                    className="btn btn-secondary flex align-center"
                                    onClick={() => {
                                        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(report.report_data, null, 2));
                                        const downloadAnchorNode = document.createElement('a');
                                        downloadAnchorNode.setAttribute("href", dataStr);
                                        downloadAnchorNode.setAttribute("download", `Graduation_Report_${report.child_name}.json`);
                                        document.body.appendChild(downloadAnchorNode);
                                        downloadAnchorNode.click();
                                        downloadAnchorNode.remove();
                                    }}
                                >
                                    <Download size={16} className="mr-1" />
                                    Download JSON
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <style jsx>{`
                .archives-container {
                    padding: 1rem;
                }
                .report-card {
                    transition: transform 0.2s;
                    border-left: 4px solid var(--primary);
                }
                .report-card:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
                }
                .mr-1 { margin-right: 0.25rem; }
                .mr-2 { margin-right: 0.5rem; }
                .flex { display: flex; }
                .align-center { align-items: center; }
                .align-start { align-items: flex-start; }
            `}</style>
        </div>
    )
}

export default ParentArchives
