import React, { useState, useEffect } from 'react'
import { Syringe, CheckCircle, Clock } from 'lucide-react'
import api from '../../utils/apiConfig'
import { useToast } from '../../utils/ToastContext'

import { useChild } from '../../contexts/ChildContext'

const STANDARD_SCHEDULE = [
    { name: "BCG", age: "At Birth", protect: "Tuberculosis" },
    { name: "Hepatitis B (Birth Dose)", age: "At Birth", protect: "Hepatitis B" },
    { name: "OPV-0 (Polio Birth Dose)", age: "At Birth", protect: "Polio" },
    { name: "Pentavalent-1 (DPT+HepB+Hib)", age: "6 Weeks", protect: "5-in-1 protection" },
    { name: "OPV-1 / Rotavirus-1 / PCV-1", age: "6 Weeks", protect: "Polio, Diarrhoea, Pneumonia" },
    { name: "Pentavalent-2 / OPV-2 / RV-2", age: "10 Weeks", protect: "Follow-up doses" },
    { name: "Pentavalent-3 / OPV-3 / RV-3 / PCV-2", age: "14 Weeks", protect: "Primary series completion" },
    { name: "MR-1 (Measles-Rubella)", age: "9-12 Months", protect: "Measles & Rubella" },
    { name: "Vitamin A (1st Dose)", age: "9 Months", protect: "Vision & Immunity" },
    { name: "DPT Booster-1 / OPV Booster", age: "16-24 Months", protect: "Boosters" },
    { name: "MR-2 / Vitamin A (2nd Dose)", age: "16-24 Months", protect: "Follow-up protection" },
    { name: "Vitamin A (3rd-9th Doses)", age: "Every 6m till 5y", protect: "Ongoing Immunity" },
    { name: "DPT Booster-2", age: "5-6 Years", protect: "Long-term protection" },
]

const VaccineSchedule = () => {
    const toast = useToast()
    const { children, fetchChildren } = useChild()
    const [selectedChild, setSelectedChild] = useState(null);
    const [vaccines, setVaccines] = useState([]);
    const [proofFiles, setProofFiles] = useState({}); // key: vaccineId, value: File
    const [selectedChildId, setSelectedChildId] = useState('');

    useEffect(() => {
        fetchChildren()
    }, [fetchChildren])

    useEffect(() => {
        // We removed auto-selection of first child to allow the default list to show on mount
    }, [children]);

    const selectChild = async (child) => {
        if (!child) {
            setSelectedChild(null);
            setSelectedChildId('');
            setVaccines([]);
            return;
        }
        setSelectedChild(child);
        setSelectedChildId(child.id);
        try {
            const r = await api.get(`/api/worker/children/${child.id}`)
            setVaccines(r.data.vaccines || [])
        } catch (e) { setVaccines([]) }
    }

    const handleProofChange = (vaccineId, e) => {
        const file = e.target.files[0];
        if (file) {
            setProofFiles(prev => ({ ...prev, [vaccineId]: file }));
        }
    };

    const markComplete = async (vaccineId) => {
        if (!proofFiles[vaccineId]) {
            toast.error('Please upload proof of dosage before marking complete');
            return;
        }
        try {
            const fd = new FormData();
            fd.append('vaccineId', vaccineId);
            fd.append('proof', proofFiles[vaccineId]);
            await api.post('/api/worker/vaccines/complete', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
            toast.success('Vaccine marked as completed!');
            // clear proof file for this vaccine
            setProofFiles(prev => {
                const { [vaccineId]: _, ...rest } = prev;
                return rest;
            });
            if (selectedChild) selectChild(selectedChild); // refresh
        } catch (e) {
            toast.error('Failed to update vaccine status');
        }
    };

    const isOverdue = (dueDate) => {
        return new Date(dueDate) < new Date() ? true : false
    }

    return (
        <div className="page-content">
            <div className="t-section-hdr mb-3">
                Vaccine Schedule
                <span className="te" style={{ color: '#555', marginLeft: '8px' }}>టీకా షెడ్యూల్</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '20px' }}>
                <div className="child-selector card" style={{ padding: '16px' }}>
                    <div className="flex-between mb-2">
                        <div className="card-title">Select Child <span className="te">శిశువు</span></div>
                        {selectedChild && (
                            <button
                                className="btn btn-secondary"
                                style={{ height: '28px', padding: '0 8px', fontSize: '0.7rem' }}
                                onClick={() => selectChild(null)}
                            >
                                Clear | క్లియర్
                            </button>
                        )}
                    </div>
                    <div className="select-wrapper">
                        <select
                            className="input select-input"
                            value={selectedChildId}
                            onChange={(e) => {
                                const child = children.find(c => c.id.toString() === e.target.value);
                                if (child) selectChild(child);
                            }}
                        >
                            <option value="" disabled={!selectedChild}>-- Choose a Child | ఎంచుకోండి --</option>
                            {children.map(c => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                    </div>
                    {children.length === 0 && <div className="zero-state" style={{ marginTop: '10px' }}>No children registered</div>}
                </div>

                <div className="card" style={{ padding: '24px', minHeight: '450px' }}>
                    {selectedChild ? (
                        <div style={{ animation: 'fadeIn 0.2s ease' }}>
                            <div className="card-header pb-2 mb-2" style={{ borderBottom: '1px solid var(--divider)' }}>
                                <div className="card-title">
                                    Individual Vaccination Plan — {selectedChild.name}
                                    <span className="te" style={{ color: '#888', marginLeft: '6px' }}>వ్యక్తిగత ప్రణాళిక</span>
                                </div>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                {vaccines.length > 0 ? vaccines.map(v => (
                                    <div key={v.id} style={{
                                        display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 14px',
                                        borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)',
                                        background: v.status === 'completed' ? 'var(--color-success-bg)' : isOverdue(v.due_date) ? 'var(--color-danger-bg)' : '#fff',
                                        transition: 'var(--transition-fast)'
                                    }}>
                                        {v.status === 'completed'
                                            ? <CheckCircle size={20} color="var(--color-success)" />
                                            : <Clock size={20} color={isOverdue(v.due_date) ? 'var(--color-danger)' : 'var(--color-warning)'} />
                                        }
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{v.vaccine_name}</div>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                                                Due: {new Date(v.due_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                {isOverdue(v.due_date) && v.status === 'pending' && <span style={{ color: 'var(--color-danger)', fontWeight: 600, marginLeft: '8px' }}>⚠ OVERDUE</span>}
                                            </div>
                                        </div>
                                        {v.status === 'pending' && (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <input
                                                    type="checkbox"
                                                    id={`chk-${v.id}`}
                                                    onChange={(e) => {
                                                        if (e.target.checked) markComplete(v.id);
                                                    }}
                                                    disabled={!proofFiles[v.id]}
                                                    style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                                                />
                                                <label htmlFor={`chk-${v.id}`} style={{ fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', marginRight: '10px' }}>
                                                    Mark Completed
                                                </label>

                                                <input
                                                    type="file"
                                                    accept="image/*,application/pdf"
                                                    id={`proof-${v.id}`}
                                                    style={{ display: 'none' }}
                                                    onChange={(e) => handleProofChange(v.id, e)}
                                                />
                                                <label htmlFor={`proof-${v.id}`} className="btn btn-secondary" style={{ cursor: 'pointer', padding: '0 10px', height: '30px', fontSize: '0.72rem' }}>
                                                    {proofFiles[v.id] ? 'Change Proof | మార్చండి' : 'Upload Proof | ధృవీకరణ'}
                                                </label>
                                                {proofFiles[v.id] && <span style={{ fontSize: '0.75rem', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '80px', whiteSpace: 'nowrap' }}>{proofFiles[v.id].name}</span>}
                                            </div>
                                        )}
                                        {v.status === 'completed' && (
                                            <span style={{ fontSize: '0.75rem', color: 'var(--color-success)', fontWeight: 600 }}>✓ Done</span>
                                        )}
                                    </div>
                                )) : <div className="zero-state">No vaccine records found for this child.</div>}
                            </div>
                        </div>
                    ) : (
                        <div style={{ animation: 'fadeIn 0.2s ease' }}>
                            <div className="card-header pb-2 mb-3" style={{ borderBottom: '1px solid var(--divider)' }}>
                                <div className="card-title">Standard Vaccination Chart <span className="te">ప్రమాణ చార్ట్</span></div>
                                <div className="t-label mt-1" style={{ color: '#888' }}>National Immunization Schedule (MoHFW India)</div>
                            </div>

                            <div className="data-table-wrapper">
                                <table className="data-table">
                                    <thead>
                                        <tr>
                                            <th>Vaccine Name <span className="th-te">టీకా పేరు</span></th>
                                            <th>Age <span className="th-te">వయస్సు</span></th>
                                            <th>Protects Against <span className="th-te">రక్షణ</span></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {STANDARD_SCHEDULE.map((s, i) => (
                                            <tr key={i} style={{ background: '#fff', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                                                <td style={{ padding: '12px', fontWeight: 700, borderBottom: '1px solid #f1f5f9' }}>{s.name}</td>
                                                <td style={{ padding: '12px', color: 'var(--color-primary)', fontWeight: 600, borderBottom: '1px solid #f1f5f9' }}>{s.age}</td>
                                                <td style={{ padding: '12px', fontSize: '0.8rem', color: 'var(--color-text-muted)', borderBottom: '1px solid #f1f5f9' }}>{s.protect}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default VaccineSchedule
