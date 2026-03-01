import React, { useState, useMemo, useEffect } from 'react'
import { useChild } from '../../contexts/ChildContext'
import ChildCard from './ChildCard'

const PAGE_SIZE = 20

// Status badge helper
const StatusBadge = ({ status }) => {
    if (status === 'low_risk') return <span className="badge badge-active"><span>Low Risk</span><span className="badge-te">తక్కువ ప్రమాదం</span></span>
    if (status === 'high_risk') return <span className="badge badge-pending"><span>High Risk</span><span className="badge-te">అధిక ప్రమాదం</span></span>
    return <span className="badge badge-inactive"><span>Pending</span><span className="badge-te">పెండింగ్</span></span>
}

const ChildList = () => {
    const { children, loading, deleteChild, fetchChildren } = useChild()
    const [searchTerm, setSearchTerm] = useState('')
    const [statusFilter, setStatusFilter] = useState('all')
    const [page, setPage] = useState(1)
    const [debSearch, setDebSearch] = useState('')

    useEffect(() => {
        fetchChildren()
        // eslint-disable-next-line
    }, [])

    useEffect(() => {
        const t = setTimeout(() => setDebSearch(searchTerm), 300)
        return () => clearTimeout(t)
    }, [searchTerm])

    const filtered = useMemo(() => {
        if (!Array.isArray(children)) return []
        let list = [...children]
        if (debSearch) {
            const q = debSearch.toLowerCase()
            list = list.filter(c =>
                (c.name?.toLowerCase() || '').includes(q) ||
                (c.parent_name?.toLowerCase() || '').includes(q) ||
                (c.parent_mobile || '').includes(q)
            )
        }
        if (statusFilter !== 'all') list = list.filter(c => c.status === statusFilter)
        return list
    }, [children, debSearch, statusFilter])

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
    const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
    const start = filtered.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1
    const end = Math.min(page * PAGE_SIZE, filtered.length)

    return (
        <div>
            {/* Header */}
            <div className="flex-between mb-2">
                <div>
                    <div className="t-section-hdr">
                        Child Records
                        <span className="te" style={{ fontFamily: 'var(--font-telugu)', fontSize: '1.1rem', color: '#555', marginLeft: '8px' }}>
                            శిశువుల జాబితా
                        </span>
                    </div>
                </div>
                <div className="flex flex-gap-sm" style={{ flexWrap: 'wrap', alignItems: 'center' }}>
                    {/* Status filters */}
                    <div className="flex flex-gap-sm">
                        {[
                            { key: 'all', en: 'All', te: 'అన్నీ' },
                            { key: 'low_risk', en: 'Low Risk', te: 'తక్కువ' },
                            { key: 'high_risk', en: 'High Risk', te: 'అధికం' }
                        ].map(f => (
                            <button
                                key={f.key}
                                onClick={() => { setStatusFilter(f.key); setPage(1) }}
                                className="btn btn-secondary"
                                style={{
                                    height: '34px',
                                    padding: '0 12px',
                                    fontSize: '0.78rem',
                                    background: statusFilter === f.key ? 'var(--black)' : undefined,
                                    color: statusFilter === f.key ? '#FFF' : undefined
                                }}
                            >
                                {f.en}
                            </button>
                        ))}
                    </div>
                    {/* Search */}
                    <div style={{ position: 'relative' }}>
                        <input
                            className="input"
                            style={{ height: '34px', paddingLeft: '32px', width: '220px' }}
                            type="text"
                            placeholder="Search name, parent... | పేరు వెతకండి"
                            value={searchTerm}
                            onChange={e => { setSearchTerm(e.target.value); setPage(1) }}
                            aria-label="Search child records | శిశు రికార్డులు వెతకండి"
                        />
                        <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#999', fontSize: '0.85rem', pointerEvents: 'none' }}>
                            ⌕
                        </span>
                    </div>
                </div>
            </div>

            {/* Loading bar */}
            {loading && <div className="loading-bar mb-2" />}

            {/* Data table */}
            <div className="card">
                <div className="data-table-wrapper">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Child Name<span className="th-te">పేరు</span></th>
                                <th>Age<span className="th-te">వయస్సు</span></th>
                                <th>Parent<span className="th-te">తల్లిదండ్రి</span></th>
                                <th>Mobile<span className="th-te">మొబైల్</span></th>
                                <th>Centre<span className="th-te">కేంద్రం</span></th>
                                <th>Status<span className="th-te">స్థితి</span></th>
                                <th>Registered<span className="th-te">నమోదు తేదీ</span></th>
                                <th>Actions<span className="th-te">చర్యలు</span></th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginated.length > 0 ? paginated.map(child => (
                                <tr key={child.id}>
                                    <td className="td-text" style={{ fontWeight: 500 }}>{child.name || '—'}</td>
                                    <td>
                                        {child.date_of_birth
                                            ? `${Math.floor((Date.now() - new Date(child.date_of_birth)) / (365.25 * 24 * 60 * 60 * 1000))} yrs`
                                            : '—'}
                                    </td>
                                    <td className="td-text">{child.parent_name || '—'}</td>
                                    <td>{child.parent_mobile || '—'}</td>
                                    <td className="td-text" style={{ maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        {child.anganwadi_centre || '—'}
                                    </td>
                                    <td><StatusBadge status={child.status} /></td>
                                    <td>
                                        {child.created_at
                                            ? new Date(child.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' })
                                            : '—'}
                                    </td>
                                    <td>
                                        <button
                                            className="btn btn-danger"
                                            style={{ height: '28px', padding: '0 10px', fontSize: '0.72rem' }}
                                            onClick={() => deleteChild(child.id)}
                                            aria-label={`Delete ${child.name} | తొలగించు`}
                                        >
                                            Delete | తొలగించు
                                        </button>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={8} style={{ padding: 0 }}>
                                        <div className="empty-state">
                                            No records found
                                            <span className="te">రికార్డులు కనుగొనబడలేదు</span>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                {/* Pagination */}
                <div className="table-pagination">
                    <div className="pagination-info">
                        Showing {start}–{end} of {filtered.length} records{' '}
                        <span className="te">| {filtered.length} నమోదులలో {start}–{end} చూపిస్తోంది</span>
                    </div>
                    {totalPages > 1 && (
                        <div className="pagination-controls">
                            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1}>&lsaquo;</button>
                            {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i + 1).map(p => (
                                <button key={p} className={p === page ? 'active' : ''} onClick={() => setPage(p)}>{p}</button>
                            ))}
                            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages}>&rsaquo;</button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default ChildList
