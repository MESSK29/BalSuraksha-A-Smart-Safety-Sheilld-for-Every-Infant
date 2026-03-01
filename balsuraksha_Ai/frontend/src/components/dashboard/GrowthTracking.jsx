import React, { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Plus, Brain, Send, Loader2, X } from 'lucide-react'
import api from '../../utils/apiConfig'
import { useToast } from '../../utils/ToastContext'

import { useChild } from '../../contexts/ChildContext'

const GrowthTracking = () => {
    const { children } = useChild()
    const [selectedChild, setSelectedChild] = useState(null)
    const [history, setHistory] = useState([])
    const [showModal, setShowModal] = useState(false)
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({ height: '', weight: '' })

    // AI context
    const [question, setQuestion] = useState('')
    const [aiResponse, setAiResponse] = useState('')
    const [aiLoading, setAiLoading] = useState(false)

    const toast = useToast()

    const selectChild = async (child) => {
        setSelectedChild(child)
        setAiResponse('')
        setQuestion('')
        fetchHistory(child.id)
    }

    const fetchHistory = async (childId) => {
        try {
            const r = await api.get(`/api/worker/growth/${childId}`)
            setHistory(r.data.records || [])
        } catch (e) { setHistory([]) }
    }

    const handleAddEntry = async (e) => {
        e.preventDefault()
        if (!formData.height || !formData.weight) return

        setLoading(true)
        try {
            const res = await api.post('/api/worker/growth', {
                childId: selectedChild.id,
                height: formData.height,
                weight: formData.weight
            })
            if (res.data.success) {
                toast.success('Growth record added! | ఎదుగుదల నమోదు విజయవంతమైంది')
                setShowModal(false)
                setFormData({ height: '', weight: '' })
                fetchHistory(selectedChild.id)
            }
        } catch (err) {
            toast.error('Failed to add record')
        } finally {
            setLoading(false)
        }
    }

    const askAI = async () => {
        if (!question.trim()) return
        setAiLoading(true)
        setAiResponse('')
        try {
            const res = await api.post('/api/worker/chat', {
                message: question,
                childId: selectedChild.id
            })
            if (res.data.success) {
                setAiResponse(res.data.reply)
            }
        } catch (err) {
            toast.error('AI Assistant failed')
        } finally {
            setAiLoading(false)
        }
    }

    return (
        <div className="page-content">
            <div className="t-section-hdr mb-3">
                Growth & Development
                <span className="te" style={{ color: '#555', marginLeft: '8px' }}>ఎదుగుదల పర్యవేక్షణ</span>
            </div>

            <div className="growth-grid">
                <div className="child-selector card">
                    <div className="card-header"><div className="card-title">Select Child <span className="te">శిశువును ఎంచుకోండి</span></div></div>
                    <div className="selector-list">
                        {children.map(c => (
                            <button
                                key={c.id}
                                className={`child-item ${selectedChild?.id === c.id ? 'active' : ''}`}
                                onClick={() => selectChild(c)}
                                style={{
                                    borderLeft: selectedChild?.id === c.id ? '4px solid var(--teal)' : '4px solid transparent',
                                    paddingLeft: '12px'
                                }}
                            >
                                <div style={{ fontWeight: selectedChild?.id === c.id ? 500 : 400 }}>{c.name}</div>
                                <div className="t-label" style={{ color: '#888', marginTop: '2px' }}>
                                    {c.status === 'high_risk' ? 'High Risk | అధిక ప్రమాదం' : 'Low Risk | తక్కువ'}
                                </div>
                            </button>
                        ))}
                        {children.length === 0 && <div className="zero-state">No children registered</div>}
                    </div>
                </div>

                <div className="chart-viewer card">
                    {selectedChild ? (
                        <div className="growth-content h-full flex flex-col">
                            <div className="card-header flex-between mb-2">
                                <div className="card-title">Weight Trend — {selectedChild.name}</div>
                                <button
                                    className="btn btn-secondary flex flex-center gap-1"
                                    style={{ height: '32px', padding: '0 12px', fontSize: '0.75rem' }}
                                    onClick={() => setShowModal(true)}
                                >
                                    <Plus size={14} /> Add Entry | నమోదు
                                </button>
                            </div>

                            <div className="trend-chart" style={{ flex: '0 0 300px' }}>
                                {history.length > 0 ? (
                                    <ResponsiveContainer width="100%" height={300}>
                                        <LineChart data={history}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                                            <XAxis dataKey="recorded_at" tickFormatter={(t) => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} tick={{ fontSize: 12 }} />
                                            <YAxis label={{ value: 'Weight (kg)', angle: -90, position: 'insideLeft', style: { fontSize: 12 } }} tick={{ fontSize: 12 }} />
                                            <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid var(--color-border)' }} />
                                            <Line type="monotone" dataKey="weight" stroke="var(--teal)" strokeWidth={2.5} dot={{ r: 4, fill: 'var(--teal)' }} activeDot={{ r: 6 }} />
                                            {history[0]?.height && (
                                                <Line type="monotone" dataKey="height" stroke="var(--coral)" strokeWidth={2} dot={{ r: 3 }} strokeDasharray="5 5" />
                                            )}
                                        </LineChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className="zero-state">No growth data recorded yet. Click "Add Entry" to start tracking.</div>
                                )}
                            </div>

                            {/* AI Question Section */}
                            <div className="ai-insight-box mt-4 p-3" style={{ background: 'var(--bg-light)', borderRadius: '12px', border: '1px solid var(--divider)' }}>
                                <div className="flex gap-2 mb-2 items-center">
                                    <Brain size={18} color="var(--teal)" />
                                    <span className="t-label" style={{ fontWeight: 600 }}>Ask AI about {selectedChild.name}</span>
                                    <span className="te" style={{ fontSize: '0.75rem', color: '#666' }}>శిశువు గురించి అడగండి</span>
                                </div>

                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Ask about weight, height or diet..."
                                        value={question}
                                        onChange={(e) => setQuestion(e.target.value)}
                                        onKeyPress={(e) => e.key === 'Enter' && askAI()}
                                        style={{ flex: 1, height: '38px', borderRadius: '20px', padding: '0 16px' }}
                                    />
                                    <button
                                        className="btn btn-primary"
                                        onClick={askAI}
                                        disabled={aiLoading || !question.trim()}
                                        style={{ width: '40px', height: '40px', borderRadius: '50%', padding: 0 }}
                                    >
                                        {aiLoading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                                    </button>
                                </div>

                                {aiResponse && (
                                    <div className="ai-response mt-3 p-3" style={{ background: '#FFF', borderRadius: '8px', borderLeft: '3px solid var(--teal)', fontSize: '0.9rem', lineHeight: 1.5 }}>
                                        {aiResponse}
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="zero-state" style={{ padding: '80px 20px' }}>
                            Select a child to view growth trends (ఎదుగుదల చూడటానికి శిశువును ఎంచుకోండి)
                        </div>
                    )}
                </div>
            </div>

            {/* Modal for adding entry */}
            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-content" style={{ maxWidth: '400px' }}>
                        <div className="modal-header">
                            <div className="card-title">Add Growth Record <span className="te">ఎదుగుదల నమోదు</span></div>
                            <button onClick={() => setShowModal(false)}><X size={20} /></button>
                        </div>
                        <form onSubmit={handleAddEntry} className="modal-body p-4">
                            <div className="form-group mb-3">
                                <label className="form-label">Height (cm) | ఎత్తు</label>
                                <input
                                    type="number"
                                    step="0.1"
                                    className="form-control"
                                    value={formData.height}
                                    onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group mb-4">
                                <label className="form-label">Weight (kg) | బరువు</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    className="form-control"
                                    value={formData.weight}
                                    onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                                    required
                                />
                            </div>
                            <button type="submit" className="btn btn-primary w-full" disabled={loading}>
                                {loading ? 'Saving...' : 'Save Record | సేవ్ చేయండి'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            <style jsx>{`
                .modal-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0,0,0,0.5);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 1000;
                }
                .modal-content {
                    background: white;
                    border-radius: 12px;
                    width: 90%;
                    overflow: hidden;
                    box-shadow: 0 10px 25px rgba(0,0,0,0.2);
                }
                .modal-header {
                    padding: 16px 20px;
                    border-bottom: 1px solid var(--divider);
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .ai-insight-box {
                    transition: all 0.3s ease;
                }
            `}</style>
        </div>
    )
}

export default GrowthTracking

