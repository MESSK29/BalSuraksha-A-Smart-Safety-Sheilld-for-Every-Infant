import React, { useState, useEffect } from 'react'
import { TrendingUp, AlertTriangle, Activity } from 'lucide-react'
import api from '../../../utils/apiConfig'

const ParentGrowthTracking = () => {
    const [records, setRecords] = useState([])
    const [milestones, setMilestones] = useState([])
    const [ageMonths, setAgeMonths] = useState(0)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchGrowth = async () => {
            try {
                const resp = await api.get('/api/parent/growth')
                if (resp.data.success) {
                    setRecords(resp.data.records || [])
                    setMilestones(resp.data.milestones || [])
                    setAgeMonths(resp.data.ageMonths || 0)
                }
            } catch (e) {
                console.error(e)
            } finally {
                setLoading(false)
            }
        }
        fetchGrowth()
    }, [])

    if (loading) return <div className="loading-bar"></div>

    const renderChart = (data, key, title, unit) => {
        if (data.length < 2) return null
        const chartWidth = 600
        const chartHeight = 220
        const padding = 40

        const values = data.map(d => d[key])
        const min = Math.min(...values) * 0.95
        const max = Math.max(...values) * 1.05
        const range = max - min || 1
        const step = (chartWidth - padding * 2) / (data.length - 1)

        const points = data.map((d, i) => {
            const x = padding + i * step
            const y = chartHeight - padding - ((d[key] - min) / range) * (chartHeight - padding * 2)
            return `${x},${y}`
        }).join(' ')

        return (
            <div className="card">
                <div className="card-header">
                    <h4 className="card-title">{title} ({unit})</h4>
                    <TrendingUp size={14} color="var(--teal)" />
                </div>
                <div className="card-body">
                    <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
                        {[0, 0.5, 1].map((frac, i) => {
                            const y = padding + frac * (chartHeight - padding * 2)
                            const val = (max - frac * range).toFixed(1)
                            return (
                                <g key={i}>
                                    <line x1={padding} y1={y} x2={chartWidth - padding} y2={y} stroke="#eee" strokeWidth="1" />
                                    <text x={padding - 8} y={y + 3} fontSize="10" fill="#999" textAnchor="end" style={{ fontFamily: 'var(--font-mono)' }}>{val}</text>
                                </g>
                            )
                        })}
                        <polyline fill="none" stroke="var(--teal)" strokeWidth="2" points={points} strokeLinejoin="round" />
                        {data.map((d, i) => {
                            const x = padding + i * step
                            const y = chartHeight - padding - ((d[key] - min) / range) * (chartHeight - padding * 2)
                            return (
                                <circle key={i} cx={x} cy={y} r="3" fill="var(--teal)" />
                            )
                        })}
                    </svg>
                </div>
            </div>
        )
    }

    const latestRecord = records[records.length - 1]
    const belowNormal = latestRecord && latestRecord.bmi && latestRecord.bmi < 14

    return (
        <div className="page-content">
            <div className="t-section-hdr mb-2">
                Growth & Development
                <span className="te" style={{ marginLeft: '8px', color: '#666' }}>వృద్ధి మరియు అభివృద్ధి</span>
            </div>

            {belowNormal && (
                <div className="emergency-alert mb-2">
                    <div className="flex flex-gap-sm align-center">
                        <AlertTriangle size={18} />
                        <span className="t-body">
                            <strong>GROWTH ALERT:</strong> Measurements are below the recommended health range.
                            <br />
                            <span className="te">హెచ్చరిక: ఎదుగుదల ఆశించిన పరిధి కంటే తక్కువగా ఉంది. వైద్యుడిని సంప్రదించండి.</span>
                        </span>
                    </div>
                </div>
            )}

            {records.length < 2 ? (
                <div className="empty-state card mb-3">
                    <Activity size={48} color="#999" strokeWidth={1} />
                    <p style={{ fontSize: '1.1rem', marginBottom: '4px' }}>Insufficient data for growth trends.</p>
                    <span className="te" style={{ color: '#666' }}>చార్ట్ల కోసం తగినంత డేటా లేదు.</span>
                </div>
            ) : (
                <div className="grid grid-3 flex-gap-md mb-2">
                    {renderChart(records, 'height', 'Height | ఎత్తు', 'CM')}
                    {renderChart(records, 'weight', 'Weight | బరువు', 'KG')}
                    {renderChart(records, 'bmi', 'BMI Status | బిఎంఐ', 'POINT')}
                </div>
            )}

            <div className="card">
                <div className="card-header flex-between align-center">
                    <h3 className="card-title">
                        Developmental Milestones
                        <span className="te" style={{ marginLeft: '10px', color: '#666' }}>మైలురాయి ట్రాకింగ్</span>
                    </h3>
                    <div className="badge badge-inactive" style={{ border: 'none', background: '#eee', color: '#000', fontSize: '0.8rem', padding: '4px 12px' }}>
                        AGE: {ageMonths}M
                    </div>
                </div>
                <div className="card-body p-0">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>DOMAIN | డొమైన్</th>
                                <th>EXPECTED | ఆశించినవి</th>
                                <th style={{ textAlign: 'right' }}>STATUS | స్థితి</th>
                            </tr>
                        </thead>
                        <tbody>
                            {milestones.length > 0 ? (
                                milestones.map((m, i) => (
                                    <tr key={i}>
                                        <td style={{ width: '30%' }}>
                                            <div className="flex flex-col">
                                                <span className="t-label" style={{ fontWeight: '500', color: '#000', textTransform: 'none', letterSpacing: '0' }}>{m.domain}</span>
                                                <span className="te" style={{ fontSize: '0.8rem', color: '#666' }}>{m.domain_te}</span>
                                            </div>
                                        </td>
                                        <td className="t-body" style={{ color: '#444' }}>{m.expected}</td>
                                        <td style={{ textAlign: 'right' }}>
                                            <span className="badge badge-active" style={{ fontSize: '0.7rem' }}>
                                                ON TRACK
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="3" className="text-center py-4 text-muted">No milestone data logged.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}

export default ParentGrowthTracking
