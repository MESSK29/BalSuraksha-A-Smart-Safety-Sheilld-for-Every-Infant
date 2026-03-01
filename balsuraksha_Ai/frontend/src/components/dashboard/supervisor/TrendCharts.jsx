import React, { useState, useEffect } from 'react'
import { TrendingUp, PieChart, BarChart3 } from 'lucide-react'
import api from '../../../utils/apiConfig'

const CHART_COLORS = {
    high: '#ef4444',
    medium: '#f59e0b',
    low: '#22c55e',
    total: '#49C5B6'
}

const TrendCharts = () => {
    const [data, setData] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            try {
                const resp = await api.get('/api/supervisor/trends')
                if (resp.data.success) setData(resp.data.trends)
            } catch (e) { console.error(e) }
            finally { setLoading(false) }
        }
        fetchData()
    }, [])

    if (loading) return <div className="loading-bar"></div>
    if (!data) return null

    // line chart data processing
    const months = data.monthly || []
    const maxVal = Math.max(...months.map(m => m.total), 1)

    // Donut chart
    const riskDist = data.riskDistribution || []
    const totalForDonut = riskDist.reduce((s, r) => s + r.count, 0) || 1
    const donutColors = { 'high_risk': '#ef4444', 'medium_risk': '#f59e0b', 'low_risk': '#22c55e' }

    const buildDonutSegments = () => {
        let offset = 0
        const circumference = 2 * Math.PI * 40
        return riskDist.map((r, i) => {
            const pct = r.count / totalForDonut
            const dashLen = pct * circumference
            const seg = (
                <circle
                    key={i}
                    cx="50" cy="50" r="40"
                    fill="none"
                    stroke={donutColors[r.status] || '#ccc'}
                    strokeWidth="12"
                    strokeDasharray={`${dashLen} ${circumference - dashLen}`}
                    strokeDashoffset={-offset}
                    style={{ transition: 'stroke-dasharray 0.6s ease' }}
                />
            )
            offset += dashLen
            return seg
        })
    }

    return (
        <div className="page-content">
            <div className="t-section-hdr mb-3">
                Health Trend Analytics
                <span className="te" style={{ marginLeft: '8px', color: '#666' }}>ఆరోగ్య ట్రెండ్ విశ్లేషణలు</span>
            </div>

            <div className="grid grid-2 flex-gap-lg mb-3">
                {/* Monthly Screening Trend (Bar Chart) */}
                <div className="card">
                    <div className="card-header">
                        <h4 className="card-title">Monthly Screening Trends | నెలవారీ స్క్రీనింగ్</h4>
                        <BarChart3 size={16} color="var(--teal)" />
                    </div>
                    <div className="card-body" style={{ padding: '20px' }}>
                        <svg viewBox="0 0 350 180" style={{ width: '100%' }}>
                            {/* Grid lines */}
                            {[0, 1, 2, 3, 4].map(i => (
                                <line key={i} x1="40" y1={20 + i * 35} x2="340" y2={20 + i * 35} stroke="#f0f0f0" strokeWidth="0.5" />
                            ))}
                            {/* Bars */}
                            {months.map((m, i) => {
                                const barW = 30
                                const gapW = (300 - months.length * barW) / (months.length + 1)
                                const x = 40 + gapW + i * (barW + gapW)
                                const barH = (m.total / maxVal) * 130
                                const y = 155 - barH
                                return (
                                    <g key={i}>
                                        <rect x={x} y={y} width={barW} height={barH} rx="2" fill="var(--teal)" opacity={0.85}>
                                            <animate attributeName="height" from="0" to={barH} dur="0.6s" fill="freeze" />
                                            <animate attributeName="y" from="155" to={y} dur="0.6s" fill="freeze" />
                                        </rect>
                                        <text x={x + barW / 2} y={y - 5} textAnchor="middle" fontSize="8" fill="#333" fontFamily="var(--font-mono)">{m.total}</text>
                                        <text x={x + barW / 2} y="170" textAnchor="middle" fontSize="7" fill="#999" fontFamily="var(--font-mono)">{m.label.slice(0, 3)}</text>
                                    </g>
                                )
                            })}
                        </svg>
                    </div>
                </div>

                {/* Screening Coverage Donut */}
                <div className="card">
                    <div className="card-header">
                        <h4 className="card-title">Screening Coverage | స్క్రీనింగ్ కవరేజ్</h4>
                        <PieChart size={16} color="var(--teal)" />
                    </div>
                    <div className="card-body flex align-center" style={{ padding: '20px', gap: '20px' }}>
                        <svg viewBox="0 0 100 100" style={{ width: '140px', height: '140px' }}>
                            <circle cx="50" cy="50" r="40" fill="none" stroke="#f0f0f0" strokeWidth="12" />
                            <circle cx="50" cy="50" r="40" fill="none" stroke="var(--teal)" strokeWidth="12"
                                strokeDasharray={`${(data.coverage / 100) * 251.3} 251.3`}
                                strokeDashoffset="0" strokeLinecap="round"
                                style={{ transform: 'rotate(-90deg)', transformOrigin: 'center', transition: 'stroke-dasharray 0.8s ease' }}
                            />
                            <text x="50" y="48" textAnchor="middle" fontSize="16" fontFamily="var(--font-mono)" fontWeight="600" fill="#333">{data.coverage}%</text>
                            <text x="50" y="60" textAnchor="middle" fontSize="6" fill="#999">COVERAGE</text>
                        </svg>
                        <div>
                            <div className="mb-1">
                                <span className="t-label">Total Children | మొత్తం</span>
                                <p className="t-mono" style={{ fontSize: '1.2rem' }}>{data.totalChildren}</p>
                            </div>
                            <div className="mb-1">
                                <span className="t-label">Screened | స్క్రీన్ అయిన</span>
                                <p className="t-mono" style={{ fontSize: '1.2rem', color: 'var(--teal)' }}>{data.screenedChildren}</p>
                            </div>
                            <div>
                                <span className="t-label">Unscreened | స్క్రీన్ కానీ</span>
                                <p className="t-mono" style={{ fontSize: '1.2rem', color: '#ef4444' }}>{data.totalChildren - data.screenedChildren}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Risk Distribution & Trend Line */}
            <div className="grid grid-2 flex-gap-lg">
                {/* Risk Distribution Donut */}
                <div className="card">
                    <div className="card-header">
                        <h4 className="card-title">Risk Distribution | ప్రమాద విభజన</h4>
                    </div>
                    <div className="card-body flex align-center" style={{ padding: '20px', gap: '20px' }}>
                        <svg viewBox="0 0 100 100" style={{ width: '140px', height: '140px' }}>
                            <circle cx="50" cy="50" r="40" fill="none" stroke="#f0f0f0" strokeWidth="12" />
                            {buildDonutSegments()}
                            <text x="50" y="50" textAnchor="middle" fontSize="12" fontFamily="var(--font-mono)" fontWeight="600" fill="#333">{totalForDonut}</text>
                            <text x="50" y="60" textAnchor="middle" fontSize="6" fill="#999">TOTAL</text>
                        </svg>
                        <div className="flex flex-col flex-gap-sm">
                            {riskDist.map((r, i) => (
                                <div key={i} className="flex align-center flex-gap-xs">
                                    <div style={{ width: '8px', height: '8px', borderRadius: '2px', backgroundColor: donutColors[r.status] || '#ccc' }}></div>
                                    <span className="t-mono" style={{ fontSize: '0.75rem' }}>{r.status?.replace('_', ' ').toUpperCase()}: {r.count}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Monthly Risk Trend Line */}
                <div className="card">
                    <div className="card-header">
                        <h4 className="card-title">Risk Trend | ప్రమాద ట్రెండ్</h4>
                        <TrendingUp size={16} color="var(--teal)" />
                    </div>
                    <div className="card-body" style={{ padding: '20px' }}>
                        <svg viewBox="0 0 350 150" style={{ width: '100%' }}>
                            {/* Grid */}
                            {[0, 1, 2, 3].map(i => (
                                <line key={i} x1="30" y1={10 + i * 40} x2="340" y2={10 + i * 40} stroke="#f0f0f0" strokeWidth="0.5" />
                            ))}
                            {/* Line for each risk level */}
                            {['high', 'medium', 'low'].map(level => {
                                const maxRisk = Math.max(...months.map(m => m[level]), 1)
                                const points = months.map((m, i) => {
                                    const x = 30 + (i / Math.max(months.length - 1, 1)) * 310
                                    const y = 130 - (m[level] / maxRisk) * 110
                                    return `${x},${y}`
                                }).join(' ')
                                return (
                                    <g key={level}>
                                        <polyline points={points} fill="none" stroke={CHART_COLORS[level]} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                        {months.map((m, i) => {
                                            const x = 30 + (i / Math.max(months.length - 1, 1)) * 310
                                            const y = 130 - (m[level] / maxRisk) * 110
                                            return <circle key={i} cx={x} cy={y} r="3" fill={CHART_COLORS[level]} />
                                        })}
                                    </g>
                                )
                            })}
                            {/* X labels */}
                            {months.map((m, i) => {
                                const x = 30 + (i / Math.max(months.length - 1, 1)) * 310
                                return <text key={i} x={x} y="148" textAnchor="middle" fontSize="7" fill="#999" fontFamily="var(--font-mono)">{m.label.slice(0, 3)}</text>
                            })}
                        </svg>
                        <div className="flex flex-gap-md mt-1" style={{ justifyContent: 'center' }}>
                            {['high', 'medium', 'low'].map(l => (
                                <div key={l} className="flex align-center flex-gap-xs">
                                    <div style={{ width: '8px', height: '3px', backgroundColor: CHART_COLORS[l], borderRadius: '1px' }}></div>
                                    <span style={{ fontSize: '0.65rem', textTransform: 'uppercase' }}>{l}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default TrendCharts
