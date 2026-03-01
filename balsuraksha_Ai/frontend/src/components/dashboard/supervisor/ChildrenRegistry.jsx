import React, { useState, useEffect } from 'react'
import { Search, Filter, Baby } from 'lucide-react'
import api from '../../../utils/apiConfig'

const riskColors = {
    'high_risk': '#ef4444', 'high': '#ef4444',
    'medium_risk': '#f59e0b', 'medium': '#f59e0b',
    'low_risk': '#22c55e', 'low': '#22c55e'
}

const ChildrenRegistry = () => {
    const [children, setChildren] = useState([])
    const [centres, setCentres] = useState([])
    const [loading, setLoading] = useState(true)
    const [filters, setFilters] = useState({ risk: '', centre: '', ageGroup: '', search: '' })

    const fetchData = async (params = {}) => {
        setLoading(true)
        try {
            const query = new URLSearchParams(params).toString()
            const resp = await api.get(`/api/supervisor/children?${query}`)
            if (resp.data.success) {
                setChildren(resp.data.children)
                if (resp.data.centres) setCentres(resp.data.centres)
            }
        } catch (e) { console.error(e) }
        finally { setLoading(false) }
    }

    useEffect(() => { fetchData() }, [])

    const applyFilters = () => {
        const params = {}
        if (filters.risk) params.risk = filters.risk
        if (filters.centre) params.centre = filters.centre
        if (filters.ageGroup) params.ageGroup = filters.ageGroup
        if (filters.search) params.search = filters.search
        fetchData(params)
    }

    useEffect(() => {
        const timeout = setTimeout(applyFilters, 400)
        return () => clearTimeout(timeout)
    }, [filters])

    return (
        <div className="page-content">
            <div className="flex flex-between align-center mb-3">
                <div className="t-section-hdr">
                    PHC Children Registry
                    <span className="te" style={{ marginLeft: '8px', color: '#666' }}>PHC శిశువుల రిజిస్ట్రీ</span>
                </div>
                <div className="badge severity-low">{children.length} Records | రికార్డులు</div>
            </div>

            {/* Filters Bar */}
            <div className="card mb-3">
                <div className="card-body" style={{ padding: '12px 16px' }}>
                    <div className="grid grid-4 flex-gap-sm">
                        <div className="form-group">
                            <label className="t-label" style={{ fontSize: '0.65rem' }}>RISK LEVEL | ప్రమాద స్థాయి</label>
                            <select className="input-text" value={filters.risk} onChange={e => setFilters({ ...filters, risk: e.target.value })}>
                                <option value="">All Risks</option>
                                <option value="high_risk">High Risk</option>
                                <option value="medium_risk">Medium Risk</option>
                                <option value="low_risk">Low Risk</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label className="t-label" style={{ fontSize: '0.65rem' }}>CENTRE | కేంద్రం</label>
                            <select className="input-text" value={filters.centre} onChange={e => setFilters({ ...filters, centre: e.target.value })}>
                                <option value="">All Centres</option>
                                {centres.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                        <div className="form-group">
                            <label className="t-label" style={{ fontSize: '0.65rem' }}>AGE GROUP | వయసు</label>
                            <select className="input-text" value={filters.ageGroup} onChange={e => setFilters({ ...filters, ageGroup: e.target.value })}>
                                <option value="">All Ages</option>
                                <option value="0-3">0–3 Years</option>
                                <option value="3-6">3–6 Years</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label className="t-label" style={{ fontSize: '0.65rem' }}>SEARCH | శోధన</label>
                            <input className="input-text" placeholder="Name / Phone" value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })} />
                        </div>
                    </div>
                </div>
            </div>

            {loading ? <div className="loading-bar"></div> : children.length === 0 ? (
                <div className="card"><div className="empty-state"><Baby size={48} color="#ddd" strokeWidth={1} /><p className="t-label">No children match the current filters.</p></div></div>
            ) : (
                <div className="card">
                    <div className="card-header" style={{ background: '#000', color: '#fff', padding: '8px 16px' }}>
                        <span className="t-mono" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>CHILD HEALTH REGISTRY</span>
                    </div>
                    <div style={{ overflowX: 'auto' }}>
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Child Name<br /><span className="te">శిశువు పేరు</span></th>
                                    <th>Age<br /><span className="te">వయసు</span></th>
                                    <th>Gender<br /><span className="te">లింగం</span></th>
                                    <th>Parent<br /><span className="te">తల్లిదండ్రులు</span></th>
                                    <th>Centre<br /><span className="te">కేంద్రం</span></th>
                                    <th>Risk<br /><span className="te">ప్రమాదం</span></th>
                                    <th>Vaccines<br /><span className="te">టీకాలు</span></th>
                                    <th>Last Screening<br /><span className="te">చివరి స్క్రీనింగ్</span></th>
                                    <th>Growth<br /><span className="te">పెరుగుదల</span></th>
                                </tr>
                            </thead>
                            <tbody>
                                {children.map(c => {
                                    const riskKey = c.latest_risk || c.status || 'low_risk'
                                    const riskClr = riskColors[riskKey] || '#999'
                                    return (
                                        <tr key={c.id}>
                                            <td style={{ fontWeight: 500 }}>{c.name}</td>
                                            <td className="t-mono" style={{ fontSize: '0.8rem' }}>{c.age}</td>
                                            <td>{c.gender}</td>
                                            <td style={{ fontSize: '0.8rem' }}>{c.parent_name}</td>
                                            <td style={{ fontSize: '0.75rem', maxWidth: '140px' }}>{c.anganwadi_centre}</td>
                                            <td>
                                                <span className="badge" style={{ backgroundColor: riskClr + '20', color: riskClr, border: `1px solid ${riskClr}40`, fontSize: '0.65rem', padding: '2px 6px' }}>
                                                    {riskKey.replace('_', ' ').toUpperCase()}
                                                </span>
                                            </td>
                                            <td className="t-mono" style={{ fontSize: '0.8rem' }}>
                                                <span style={{ color: '#22c55e' }}>{c.vaccines_completed}</span>
                                                <span style={{ color: '#999' }}>/</span>
                                                <span style={{ color: '#f59e0b' }}>{c.vaccines_completed + c.vaccines_pending}</span>
                                            </td>
                                            <td className="t-mono" style={{ fontSize: '0.75rem' }}>
                                                {c.last_screening_date ? new Date(c.last_screening_date).toLocaleDateString('en-IN') : '—'}
                                            </td>
                                            <td>
                                                <span style={{ fontSize: '0.75rem', color: c.growthStatus === 'Normal' ? '#22c55e' : c.growthStatus === 'Underweight' ? '#ef4444' : '#999' }}>
                                                    {c.growthStatus}
                                                </span>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    )
}

export default ChildrenRegistry
