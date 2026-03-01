import React, { useState, useEffect } from 'react'
import { Stethoscope, FileText, Upload, Clock, CheckCircle, AlertTriangle, Activity, ChevronRight, ExternalLink } from 'lucide-react'
import api from '../../../utils/apiConfig'

const ParentReferrals = () => {
    const [referrals, setReferrals] = useState([])
    const [loading, setLoading] = useState(true)
    const [followUpForm, setFollowUpForm] = useState({ referralId: null, notes: '', status: '' })

    useEffect(() => {
        const fetch = async () => {
            try {
                const resp = await api.get('/api/parent/referrals')
                if (resp.data.success) setReferrals(resp.data.referrals || [])
            } catch (e) {
                console.error(e)
            } finally {
                setLoading(false)
            }
        }
        fetch()
    }, [])

    const handleFollowUp = async (referralId) => {
        try {
            await api.post('/api/parent/referrals/followup', {
                referralId,
                notes: followUpForm.notes,
                status: followUpForm.status || undefined,
            })
            const resp = await api.get('/api/parent/referrals')
            if (resp.data.success) setReferrals(resp.data.referrals || [])
            setFollowUpForm({ referralId: null, notes: '', status: '' })
        } catch (e) {
            console.error(e)
        }
    }

    if (loading) return <div className="loading-bar"></div>

    return (
        <div className="page-content">
            <div className="t-section-hdr mb-2">
                Referrals & Medical Follow-up
                <span className="te" style={{ marginLeft: '8px', color: '#666' }}>రిఫరల్ మరియు వైద్య ఫాలో-అప్</span>
            </div>

            {referrals.length === 0 ? (
                <div className="empty-state card">
                    <Stethoscope size={48} color="var(--teal)" strokeWidth={1} />
                    <p className="t-label">No active referrals found.</p>
                    <span className="te">ప్రస్తుతం ఎటువంటి రిఫరల్‌లు లేవు.</span>
                    <p style={{ fontSize: '0.8rem', opacity: 0.6, marginTop: '8px' }}>
                        Referrals are generated automatically for high-risk screening results.
                    </p>
                </div>
            ) : (
                <div className="grid grid-2 flex-gap-md">
                    {referrals.map((r, i) => (
                        <div key={r.id || i} className="card">
                            <div className="card-header" style={{ borderBottom: '1px solid #eee' }}>
                                <div className="flex flex-col">
                                    <h3 className="card-title t-mono" style={{ fontSize: '1rem', color: 'var(--teal)' }}>
                                        {r.child_name.toUpperCase()}
                                    </h3>
                                    <span className="t-label" style={{ fontSize: '0.7rem' }}>
                                        PHC: {r.phc_name || r.child_phc || 'REGIONAL HOSPITAL'}
                                    </span>
                                </div>
                                <span className={`badge ${r.status === 'completed' ? 'severity-low' : r.status === 'under_treatment' ? 'severity-medium' : 'severity-high'}`}>
                                    {r.status?.replace('_', ' ').toUpperCase() || 'PENDING'}
                                </span>
                            </div>

                            <div className="card-body">
                                <div className="flex flex-col mb-1">
                                    <span className="t-label">Referral Date | రిఫరల్ తేదీ</span>
                                    <span className="t-data" style={{ fontSize: '0.9rem' }}>{r.referral_date || 'N/A'}</span>
                                </div>

                                {r.follow_up_notes && (
                                    <div className="flex flex-col mb-1 p-1" style={{ background: '#f9f9f9', borderRadius: '4px' }}>
                                        <span className="t-label">Last Follow-up | గత ఫాలో-అప్</span>
                                        <p className="t-body" style={{ fontSize: '0.85rem' }}>{r.follow_up_notes}</p>
                                    </div>
                                )}

                                {r.proof_url && (
                                    <div className="flex flex-gap-sm align-center mb-1">
                                        <ExternalLink size={14} color="var(--teal)" />
                                        <a href={r.proof_url} target="_blank" rel="noreferrer" className="t-body" style={{ color: 'var(--teal)', fontSize: '0.8rem', textDecoration: 'underline' }}>
                                            View Hospital Document | పత్రాన్ని చూడండి
                                        </a>
                                    </div>
                                )}

                                <div className="divider mt-1 mb-1"></div>

                                {followUpForm.referralId === r.id ? (
                                    <div className="form-group">
                                        <label className="t-label">Update Status | స్థితిని నవీకరించండి</label>
                                        <select
                                            value={followUpForm.status}
                                            onChange={e => setFollowUpForm({ ...followUpForm, status: e.target.value })}
                                            className="input-text mb-1"
                                            style={{ height: '36px', fontSize: '0.85rem' }}
                                        >
                                            <option value="">Select Status | ఎంచుకోండి</option>
                                            <option value="pending">Pending | పెండింగ్</option>
                                            <option value="under_treatment">Under Treatment | చికిత్సలో</option>
                                            <option value="completed">Completed | పూర్తయింది</option>
                                        </select>

                                        <label className="t-label">Follow-up Notes | గమనికలు</label>
                                        <textarea
                                            placeholder="Describe treatment progress... | చికిత్స పురోగతిని వివరించండి..."
                                            value={followUpForm.notes}
                                            onChange={e => setFollowUpForm({ ...followUpForm, notes: e.target.value })}
                                            className="input-text mb-1"
                                            rows={2}
                                            style={{ fontSize: '0.85rem' }}
                                        />

                                        <div className="flex flex-gap-sm">
                                            <button className="btn btn-primary btn-sm flex-1" onClick={() => handleFollowUp(r.id)}>
                                                Submit | సమర్పించు
                                            </button>
                                            <button className="btn btn-secondary btn-sm" onClick={() => setFollowUpForm({ referralId: null, notes: '', status: '' })}>
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <button
                                        className="btn btn-secondary btn-sm"
                                        style={{ width: '100%', justifyContent: 'center' }}
                                        onClick={() => setFollowUpForm({ ...followUpForm, referralId: r.id })}
                                    >
                                        <FileText size={14} className="mr-1" />
                                        Report Visit Progress | ఫాలో-అప్ జోడించు
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

export default ParentReferrals
