import React, { useState, useEffect } from 'react'
import { Brain, TrendingUp, TrendingDown, AlertCircle, Zap } from 'lucide-react'
import api from '../../../utils/apiConfig'

const severityConfig = {
    'high': { color: '#ef4444', icon: AlertCircle, bg: '#fef2f2' },
    'medium': { color: '#f59e0b', icon: TrendingUp, bg: '#fffbeb' },
    'low': { color: '#22c55e', icon: TrendingDown, bg: '#f0fdf4' }
}

const AiInsights = () => {
    const [insights, setInsights] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            try {
                const resp = await api.get('/api/supervisor/insights')
                if (resp.data.success) setInsights(resp.data.insights)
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
                    AI Intelligence Panel
                    <span className="te" style={{ marginLeft: '8px', color: '#666' }}>AI మేధస్సు ప్యానెల్</span>
                </div>
                <div className="flex align-center flex-gap-xs">
                    <Brain size={16} color="var(--teal)" />
                    <span className="t-mono" style={{ fontSize: '0.7rem', color: '#999' }}>POWERED BY BALSURAKSHA AI</span>
                </div>
            </div>

            {insights.length === 0 ? (
                <div className="card">
                    <div className="empty-state" style={{ padding: '60px 20px' }}>
                        <Brain size={48} color="#ddd" strokeWidth={1} />
                        <p className="t-label mt-2">Insufficient data for AI analysis.</p>
                        <span className="te" style={{ color: '#999' }}>AI విశ్లేషణ కోసం తగినంత డేటా లేదు.</span>
                    </div>
                </div>
            ) : (
                <div className="flex flex-col flex-gap-md">
                    {insights.map((insight, i) => {
                        const config = severityConfig[insight.severity] || severityConfig['medium']
                        const IconComp = config.icon
                        return (
                            <div key={i} className="card sv-insight-card" style={{ borderLeft: `4px solid ${config.color}`, animationDelay: `${i * 100}ms` }}>
                                <div className="card-body" style={{ padding: '16px 20px' }}>
                                    <div className="flex flex-between align-center">
                                        <div className="flex align-center flex-gap-sm" style={{ flex: 1 }}>
                                            <div style={{ width: '36px', height: '36px', borderRadius: '8px', backgroundColor: config.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <IconComp size={18} color={config.color} />
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <h4 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '2px' }}>
                                                    {insight.title}
                                                    <span className="te" style={{ marginLeft: '8px', fontWeight: 400, color: '#888' }}>{insight.titleTe}</span>
                                                </h4>
                                                <p className="t-body" style={{ fontSize: '0.82rem', color: '#555' }}>{insight.message}</p>
                                                <p className="te" style={{ fontSize: '0.75rem', color: '#999', marginTop: '2px' }}>{insight.messageTe}</p>
                                            </div>
                                        </div>
                                        {insight.metric && (
                                            <div style={{ textAlign: 'center', minWidth: '60px' }}>
                                                <span className="t-mono" style={{ fontSize: '1.4rem', fontWeight: 700, color: config.color }}>{insight.metric}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}

export default AiInsights
