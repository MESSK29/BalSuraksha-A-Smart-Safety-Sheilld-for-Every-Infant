import React, { useState, useEffect } from 'react'
import { Brain, Upload, ShieldAlert, Activity } from 'lucide-react'
import api from '../../utils/apiConfig'
import { useToast } from '../../utils/ToastContext'
import { useChild } from '../../contexts/ChildContext'
import { useAuth } from '../../contexts/AuthContext'

const AIScreening = () => {
    const toast = useToast()
    const { role: authRole } = useAuth()
    const { children, fetchChildren } = useChild()
    const [formData, setFormData] = useState({
        childId: '', height: '', weight: '', symptoms: '', nutritionStatus: 'good'
    })
    const [image, setImage] = useState(null)
    const [result, setResult] = useState(null)
    const [screeningId, setScreeningId] = useState(null)
    const [loading, setLoading] = useState(false)
    const [isSharing, setIsSharing] = useState(false)
    const [stage, setStage] = useState('')

    // Ensure list is fresh on mount
    useEffect(() => {
        fetchChildren()
    }, [fetchChildren])

    const handleScreening = async (e) => {
        e.preventDefault()
        setLoading(true)
        setStage('Uploading data...')
        try {
            const endpoint = authRole === 'parent' ? '/api/parent/screening' : '/api/worker/screening'
            const fd = new FormData()
            Object.keys(formData).forEach(k => fd.append(k, formData[k]))
            if (image) fd.append('image', image)
            setStage('AI analyzing...')
            const resp = await api.post(endpoint, fd, {
                headers: { 'Content-Type': 'multipart/form-data' }
            })
            setStage('Report generated!')

            // Extract assessment and ID
            const assessment = resp.data.assessment;
            const sId = resp.data.screeningId;

            if (assessment) {
                // Defensive: Ensure text fields are strings to prevent React rendering crashes
                const sanitized = {
                    ...assessment,
                    summary: typeof assessment.summary === 'object' ? JSON.stringify(assessment.summary) : assessment.summary,
                    reasons: typeof assessment.reasons === 'object' ? JSON.stringify(assessment.reasons) : assessment.reasons,
                    recommendation: typeof assessment.recommendation === 'object' ? JSON.stringify(assessment.recommendation) : assessment.recommendation
                };
                setResult(sanitized)
                setScreeningId(sId)
                toast.success('AI screening completed successfully!')
            } else {
                throw new Error('Incomplete AI response')
            }
        } catch (err) {
            console.error('AIScreening Error:', err);
            const errorMsg = err.response?.data?.message || 'Screening failed. Please check your connection.';
            toast.error(errorMsg);
            setStage('')
        } finally {
            setLoading(false)
        }
    }

    const handleShare = async () => {
        setIsSharing(true)
        try {
            const resp = await api.post('/api/worker/screening/share', { screeningId })
            if (resp.data.success) {
                toast.success('Report shared with parent! (నివేదిక పంపబడింది)')
                setScreeningId(null)
            }
        } catch (err) {
            toast.error('Sharing failed. Please try again.')
        } finally {
            setIsSharing(false)
        }
    }

    // Helper to render assessment text safely
    const renderText = (value) => {
        if (!value) return null;
        if (typeof value === 'object') return JSON.stringify(value);
        return value;
    }

    return (
        <div className="page-content">
            <div className="t-section-hdr mb-3">
                AI Child Screening
                <span className="te" style={{ color: '#555', marginLeft: '8px' }}>AI శిశు పరిశీలన</span>
            </div>

            <div className="screening-grid">
                {/* LEFT COLUMN: Input Form */}
                <form className="screening-form card" onSubmit={handleScreening}>
                    <div className="field-group mb-2">
                        <div className="field-label field-required">
                            <span className="label-en">Select Child</span>
                            <span className="label-te">శిశువును ఎంచుకోండి</span>
                        </div>
                        <div className="select-wrapper">
                            <select
                                className="input select-input"
                                onChange={e => setFormData({ ...formData, childId: e.target.value })}
                                required
                            >
                                <option value="">Choose a child... | ఎంచుకోండి</option>
                                {children.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="form-grid-2 mb-2">
                        <div className="field-group">
                            <div className="field-label">
                                <span className="label-en">Height (cm)</span>
                                <span className="label-te">ఎత్తు (సెం.మీ)</span>
                            </div>
                            <input className="input" type="number" onChange={e => setFormData({ ...formData, height: e.target.value })} placeholder="e.g. 75" />
                        </div>
                        <div className="field-group">
                            <div className="field-label">
                                <span className="label-en">Weight (kg)</span>
                                <span className="label-te">బరువు (కిలోలు)</span>
                            </div>
                            <input className="input" type="number" step="0.1" onChange={e => setFormData({ ...formData, weight: e.target.value })} placeholder="e.g. 8.5" />
                        </div>
                    </div>

                    <div className="field-group mb-3">
                        <div className="field-label">
                            <span className="label-en">Observable Symptoms</span>
                            <span className="label-te">లక్షణాలు</span>
                        </div>
                        <textarea className="input" rows="3" onChange={e => setFormData({ ...formData, symptoms: e.target.value })} placeholder="Describe visible health issues... | లక్షణాలు వివరించండి" />
                    </div>

                    <div className="upload-box" onClick={() => document.getElementById('ai-img-upload').click()}>
                        <input id="ai-img-upload" type="file" hidden accept="image/*" onChange={e => setImage(e.target.files[0])} />
                        <div className="upload-ui">
                            {image
                                ? <span className="t-data" style={{ color: 'var(--teal)' }}>📎 {image.name}</span>
                                : <><Upload size={24} /> <span className="t-label">Upload Child Photo / Symptoms</span></>}
                        </div>
                    </div>

                    <button type="submit" className="btn btn-primary btn-full mt-2" disabled={loading || !formData.childId}>
                        {loading ? <span className="t-data">{stage}</span> : (
                            <>
                                <span>START AI ANALYSIS</span>
                                <span className="btn-te">AI విశ్లేషణను ప్రారంభించండి</span>
                            </>
                        )}
                    </button>
                </form>

                {/* RIGHT COLUMN: Results Display */}
                <div className="screening-result card">
                    {result ? (
                        <div className={`result-content severity-${renderText(result.risk)}`}>
                            <div className="result-header">
                                <Brain size={20} color={result.risk === 'high_risk' ? 'var(--coral)' : 'var(--teal)'} />
                                <h3 className="t-card-title">ASSESSMENT REPORT (నివేదిక)</h3>
                            </div>

                            <div className="result-body">
                                <p className="result-summary">{renderText(result.summary)}</p>

                                <div className="result-meta-item">
                                    <span className="result-meta-label">Risk Level | ప్రమాదం</span>
                                    <span className={`result-meta-value ${result.risk === 'high_risk' ? 't-telugu' : ''}`} style={{ color: result.risk === 'high_risk' ? 'var(--coral)' : result.risk === 'low_risk' ? 'var(--teal)' : 'inherit' }}>
                                        {String(result.risk || '').toUpperCase()}
                                    </span>
                                </div>

                                {result.reasons && (
                                    <div className="recommendation-box">
                                        <h4>Primary Factors (కారణాలు)</h4>
                                        <p>{renderText(result.reasons)}</p>
                                    </div>
                                )}

                                <div className="recommendation-box">
                                    <h4>Recommended Protocol (సిఫార్సు)</h4>
                                    <p>{renderText(result.recommendation) || "Follow standard departmental guidelines."}</p>
                                </div>

                                {result.risk === 'high_risk' && (
                                    <div className="emergency-alert">
                                        ⚠️ EMERGENCY: MEET DOCTOR IMMEDIATELY
                                        <div className="te" style={{ fontSize: '0.85rem', marginTop: '4px' }}>వైద్యుడిని వెంటనే సంప్రదించండి</div>
                                    </div>
                                )}
                            </div>

                            <div className="disclaimer text-muted" style={{ fontSize: '0.7rem', marginTop: '1.5rem', paddingTop: '10px', borderTop: '1px solid var(--border-light)' }}>
                                System-generated assessment. Consult actual health professional for diagnosis.
                            </div>

                            {screeningId && authRole !== 'parent' && (
                                <button
                                    className="btn btn-secondary btn-full mt-3"
                                    onClick={handleShare}
                                    disabled={isSharing}
                                >
                                    {isSharing ? 'Sharing...' : (
                                        <>
                                            <span>Share with Parent</span>
                                            <span className="btn-te">తల్లిదండ్రులకు పంపండి</span>
                                        </>
                                    )}
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="zero-state-result">
                            <Brain size={48} />
                            <div className="t-body">Submit diagnostics to generate report</div>
                            <div className="te text-muted">నివేదిక కోసం సమాచారాన్ని సమర్పించండి</div>
                        </div>
                    )}
                </div>
            </div>

            {/* Educational Resources Hub */}
            <div className="form-section-divider mt-4">
                <span style={{ fontSize: '1.1rem', fontWeight: 600 }}>Education Hub | విద్యా కేంద్రం</span>
            </div>

            <div className="video-hub-container">
                {[
                    {
                        category: "Child Nutrition (పోషకాహారం)",
                        videos: [
                            { id: "Evji_ebWZQU", title: "Nutrition Guide", desc: "Proper feeding practices for growth." },
                            { id: "Ha16Hvoh6c4", title: "Feeding Basics", desc: "Interactive and responsive feeding tips." },
                            { id: "81G22t2UHxA", title: "Balanced Diet", desc: "Building immunity through food." }
                        ]
                    },
                    {
                        category: "Development (అభివృద్ధి మైలురాళ్ళు)",
                        videos: [
                            { id: "VVmMK4ZcPxY", title: "Milestones", desc: "Understanding age-appropriate growth." },
                            { id: "R0fiu2S0_3M", title: "Brain Growth", desc: "Cognitive and mental health foundation." }
                        ]
                    }
                ].map((cat, idx) => (
                    <div key={idx} className="category-section mb-4">
                        <h4 style={{
                            fontSize: '0.95rem',
                            fontWeight: 700,
                            color: 'var(--google-blue)',
                            marginBottom: '16px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}>
                            <div style={{ width: '4px', height: '16px', background: 'var(--google-blue)', borderRadius: '2px' }}></div>
                            {cat.category}
                        </h4>
                        <div className="edu-resource-grid">
                            {cat.videos.map(v => (
                                <div className="video-card-premium" key={v.id} style={{
                                    background: 'white',
                                    borderRadius: '12px',
                                    overflow: 'hidden',
                                    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                                    transition: 'transform 0.3s ease, box-shadow 0.3s ease'
                                }}>
                                    <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0 }}>
                                        <iframe
                                            style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
                                            src={`https://www.youtube.com/embed/${v.id}`}
                                            title={v.title}
                                            frameBorder="0"
                                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                            allowFullScreen
                                        ></iframe>
                                    </div>
                                    <div className="video-info" style={{ padding: '12px' }}>
                                        <h4 style={{ fontSize: '0.85rem', fontWeight: 600, margin: '0 0 4px 0', color: '#202124' }}>{v.title}</h4>
                                        <p style={{ fontSize: '0.75rem', color: '#5f6368', margin: 0 }}>{v.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default AIScreening
