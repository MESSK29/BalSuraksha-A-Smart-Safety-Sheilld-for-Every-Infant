import React, { useState, useEffect } from 'react'
import { Users, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react'
import api from '../../../utils/apiConfig'

const statusColor = {
    'Excellent': '#22c55e',
    'Good': '#f59e0b',
    'Needs Attention': '#ef4444'
}

const WorkerPerformance = () => {
    const [workers, setWorkers] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            try {
                const resp = await api.get('/api/supervisor/workers')
                if (resp.data.success) setWorkers(resp.data.workers)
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
                    Worker Performance Tracker
                    <span className="te" style={{ marginLeft: '8px', color: '#666' }}>వర్కర్ పనితీరు ట్రాకర్</span>
                </div>
                <div className="badge severity-low">{workers.length} Workers | వర్కర్లు</div>
            </div>

            {/* Performance Formula Info */}
            <div className="card mb-3" style={{ borderLeft: '4px solid var(--teal)' }}>
                <div className="card-body" style={{ padding: '12px 16px' }}>
                    <span className="t-label" style={{ fontSize: '0.7rem', letterSpacing: '1px' }}>PERFORMANCE ALGORITHM | పనితీరు అల్గారిథం</span>
                    <p className="t-mono" style={{ fontSize: '0.75rem', marginTop: '4px', color: '#555' }}>
                        Score = (Screenings Completed × 40%) + (Data Accuracy × 30%) + (Reporting Timeliness × 30%)
                    </p>
                </div>
            </div>

            {workers.length === 0 ? (
                <div className="card">
                    <div className="empty-state">
                        <Users size={48} color="#ddd" strokeWidth={1} />
                        <p className="t-label">No workers registered in the system.</p>
                        <span className="te">సిస్టమ్‌లో వర్కర్లు నమోదు కాలేదు.</span>
                    </div>
                </div>
            ) : (
                <div className="card">
                    <div className="card-header" style={{ background: '#000', color: '#fff', padding: '8px 16px' }}>
                        <span className="t-mono" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>WORKER PERFORMANCE MATRIX</span>
                    </div>
                    <div style={{ overflowX: 'auto' }}>
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Worker Name<br /><span className="te">వర్కర్ పేరు</span></th>
                                    <th>Centre<br /><span className="te">కేంద్రం</span></th>
                                    <th>Children<br /><span className="te">శిశువులు</span></th>
                                    <th>Screenings<br /><span className="te">స్క్రీనింగ్‌లు</span></th>
                                    <th>High Risk<br /><span className="te">అధిక ప్రమాదం</span></th>
                                    <th>Score<br /><span className="te">స్కోర్</span></th>
                                    <th>Status<br /><span className="te">స్థితి</span></th>
                                </tr>
                            </thead>
                            <tbody>
                                {workers.map(w => (
                                    <tr key={w.id}>
                                        <td>
                                            <div className="flex align-center flex-gap-sm">
                                                <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: 'var(--teal)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', color: '#fff', fontWeight: 600 }}>
                                                    {w.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                                                </div>
                                                <div>
                                                    <div style={{ fontWeight: 500, fontSize: '0.85rem' }}>{w.name}</div>
                                                    <div className="t-mono" style={{ fontSize: '0.65rem', color: '#999' }}>{w.mobile}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="t-body" style={{ fontSize: '0.8rem', maxWidth: '160px' }}>{w.centre}</td>
                                        <td className="t-mono">{w.childrenHandled}</td>
                                        <td className="t-mono">{w.screeningsCompleted}</td>
                                        <td className="t-mono" style={{ color: w.highRiskReported > 0 ? '#ef4444' : 'inherit' }}>{w.highRiskReported}</td>
                                        <td>
                                            <div className="flex align-center flex-gap-xs">
                                                <div style={{ width: '50px', height: '4px', borderRadius: '2px', backgroundColor: '#eee', overflow: 'hidden' }}>
                                                    <div style={{ width: `${w.performanceScore}%`, height: '100%', backgroundColor: statusColor[w.status], borderRadius: '2px', transition: 'width 0.8s ease' }}></div>
                                                </div>
                                                <span className="t-mono" style={{ fontSize: '0.8rem', fontWeight: 600, color: statusColor[w.status] }}>{w.performanceScore}%</span>
                                            </div>
                                        </td>
                                        <td>
                                            <span className="badge" style={{ backgroundColor: statusColor[w.status] + '20', color: statusColor[w.status], border: `1px solid ${statusColor[w.status]}40`, fontSize: '0.7rem', padding: '2px 8px' }}>
                                                {w.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    )
}

export default WorkerPerformance
