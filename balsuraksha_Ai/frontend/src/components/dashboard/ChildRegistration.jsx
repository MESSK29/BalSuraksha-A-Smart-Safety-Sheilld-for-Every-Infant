import React, { useState, useEffect, useRef } from 'react'
import api from '../../utils/apiConfig'
import { useToast } from '../../utils/ToastContext'
import { useChild } from '../../contexts/ChildContext'
import { ANGANWADI_CENTRES } from '../../utils/constants'

const STEPS = [
    { en: 'Child Information', te: 'శిశువు సమాచారం' },
    { en: 'Parental Details', te: 'తల్లిదండ్రుల వివరాలు' },
    { en: 'Verification & Review', te: 'ధృవీకరణ మరియు సమీక్ష' }
]

const ChildRegistration = ({ user, onComplete }) => {
    const toast = useToast()
    const { addChild } = useChild()
    const [step, setStep] = useState(0)
    const [formData, setFormData] = useState({
        name: '', dob: '', gender: '', parentName: '',
        parentMobile: '', address: '',
        anganwadiCentre: (user && user.anganwadiCentre) || '',
        birthWeight: '',
        birthCertificateNumber: '',
        latitude: '', longitude: '', auto_location_captured: 0,
        location_captured_by_role: 'anganwadi_worker', location_timestamp: ''
    })

    const [photo, setPhoto] = useState(null)
    const [loading, setLoading] = useState(false)
    const [locationLoading, setLocationLoading] = useState(false)
    const locationReqTime = useRef(0)

    const updateField = (key, val) => setFormData(prev => ({ ...prev, [key]: val }))

    const handleSubmit = async () => {
        setLoading(true)
        try {
            const fd = new FormData()
            Object.keys(formData).forEach(key => {
                fd.append(key, formData[key])
            })
            if (photo) fd.append('photo', photo)

            const resp = await api.post('/api/worker/children', fd, {
                headers: { 'Content-Type': 'multipart/form-data' }
            })

            if (resp.data.success && resp.data.child) {
                addChild(resp.data.child)
                toast.success('Child registered successfully! | శిశువు నమోదు విజయవంతమైంది')
                onComplete()
            }
        } catch (err) {
            const msg = err?.response?.data?.message
            toast.error(msg || 'Registration failed. | నమోదు విఫలమైంది.')
        } finally {
            setLoading(false)
        }
    }

    const handleLiveLocation = () => {
        const now = Date.now()
        if (now - locationReqTime.current < 5000) return
        locationReqTime.current = now

        if (!navigator.geolocation) {
            toast.error('Geolocation not supported | జియోలోకేషన్ సపోర్ట్ చేయబడదు')
            return
        }

        setLocationLoading(true)
        navigator.geolocation.getCurrentPosition(
            async (pos) => {
                const lat = pos.coords.latitude
                const lng = pos.coords.longitude

                // Attempt reverse geocoding to fill address
                try {
                    const revResp = await api.post('/api/worker/maps/reverse', { lat, lng })
                    if (revResp.data.success) {
                        const addrData = revResp.data.address
                        const formattedAddr = typeof addrData === 'string' ? addrData : addrData.formatted_address

                        setFormData(prev => ({
                            ...prev,
                            latitude: lat,
                            longitude: lng,
                            address: formattedAddr || prev.address,
                            auto_location_captured: 1,
                            location_timestamp: new Date().toISOString()
                        }))
                        toast.success('Location & Address captured | స్థానం మరియు చిరునామా గ్రహించబడింది')
                    } else {
                        throw new Error('Reverse geocoding failed')
                    }
                } catch (err) {
                    console.error('Reverse geocode error:', err)
                    setFormData(prev => ({
                        ...prev,
                        latitude: lat,
                        longitude: lng,
                        auto_location_captured: 1,
                        location_timestamp: new Date().toISOString()
                    }))
                    toast.warning('Location captured, but address lookup failed | స్థానం గ్రహించబడింది, కానీ చిరునామా లభించలేదు')
                } finally {
                    setLocationLoading(false)
                }
            },
            (err) => {
                setLocationLoading(false)
                console.error('Geolocation error:', err)
                toast.warning('Unable to get location. Ensure GPS is ON. | స్థానాన్ని పొందడం సాధ్యం కాలేదు. GPS ఆన్ చేయండి.')
            },
            { enableHighAccuracy: true, timeout: 10000 }
        )
    }

    const canNext = () => {
        if (step === 0) {
            const certRegex = /^[A-Za-z0-9-]{6,20}$/
            return formData.name && formData.dob && formData.gender && certRegex.test(formData.birthCertificateNumber)
        }
        if (step === 1) return formData.parentName && formData.parentMobile && formData.anganwadiCentre && formData.address
        return true
    }

    return (
        <div className="page-content" style={{ maxWidth: '800px', margin: '0 auto' }}>
            <div className="flex-between mb-3">
                <div className="t-section-hdr">
                    Child Registration
                    <span className="te" style={{ color: '#555', marginLeft: '8px' }}>శిశువు నమోదు</span>
                </div>
                {!loading && step < 3 && (
                    <div className="t-label" style={{ color: 'var(--google-blue)', fontWeight: 600 }}>
                        Step {step + 1} of 3 | దశ {step + 1}/3
                    </div>
                )}
            </div>

            <div className="card" style={{ boxShadow: 'var(--shadow-md)', border: 'none' }}>
                <div className="card-header" style={{ background: 'var(--google-blue)', color: '#FFF', padding: '1.5rem' }}>
                    <div className="card-title" style={{ color: '#FFF', fontSize: '1.2rem' }}>
                        {STEPS[step]?.en || 'Success!'}
                        <span className="te" style={{ color: 'rgba(255,255,255,0.7)', marginLeft: '10px', fontWeight: 400 }}>{STEPS[step]?.te || 'విజయం!'}</span>
                    </div>
                </div>

                <div className="card-body" style={{ padding: '2rem' }}>
                    <div key={step} className="step-content">
                        {/* Step 0: Basic Info */}
                        {step === 0 && (
                            <div className="form-grid-2">
                                <div className="field-group">
                                    <div className="field-label field-required">
                                        <span className="label-en">Child Name</span>
                                        <span className="label-te">శిశువు పేరు</span>
                                    </div>
                                    <input
                                        className="input"
                                        type="text"
                                        value={formData.name}
                                        onChange={e => updateField('name', e.target.value)}
                                        placeholder="Full name"
                                    />
                                </div>
                                <div className="field-group">
                                    <div className="field-label field-required">
                                        <span className="label-en">Date of Birth</span>
                                        <span className="label-te">పుట్టిన తేదీ</span>
                                    </div>
                                    <input
                                        className="input"
                                        type="date"
                                        value={formData.dob}
                                        onChange={e => updateField('dob', e.target.value)}
                                    />
                                </div>
                                <div className="field-group">
                                    <div className="field-label field-required">
                                        <span className="label-en">Birth Certificate ID</span>
                                        <span className="label-te">పుట్టిన ధృవీకరణ పత్రం సంఖ్య</span>
                                    </div>
                                    <input
                                        className={`input ${formData.birthCertificateNumber && !/^[A-Za-z0-9-]{6,20}$/.test(formData.birthCertificateNumber) ? 'is-error' : ''}`}
                                        type="text"
                                        value={formData.birthCertificateNumber}
                                        onChange={e => updateField('birthCertificateNumber', e.target.value)}
                                        placeholder="6-20 characters"
                                    />
                                    <div className="t-label" style={{ fontSize: '0.7rem', color: '#888', marginTop: '4px' }}>
                                        Letters, numbers, and dashes only
                                    </div>
                                </div>
                                <div className="field-group">
                                    <div className="field-label field-required">
                                        <span className="label-en">Gender</span>
                                        <span className="label-te">లింగం</span>
                                    </div>
                                    <div className="select-wrapper">
                                        <select
                                            className="input select-input"
                                            value={formData.gender}
                                            onChange={e => updateField('gender', e.target.value)}
                                        >
                                            <option value="">Select gender</option>
                                            <option value="male">Male | పురుషుడు</option>
                                            <option value="female">Female | స్త్రీ</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="field-group">
                                    <div className="field-label">
                                        <span className="label-en">Birth Weight (kg)</span>
                                        <span className="label-te">పుట్టినప్పుడు బరువు (kg)</span>
                                    </div>
                                    <input
                                        className="input"
                                        type="number"
                                        step="0.1"
                                        value={formData.birthWeight}
                                        onChange={e => updateField('birthWeight', e.target.value)}
                                        placeholder="e.g. 3.2"
                                    />
                                </div>
                            </div>
                        )}

                        {/* Step 1: Parent & Location */}
                        {step === 1 && (
                            <div className="form-grid-2">
                                <div className="field-group">
                                    <div className="field-label field-required">
                                        <span className="label-en">Parent/Guardian Name</span>
                                        <span className="label-te">తల్లిదండ్రుల పేరు</span>
                                    </div>
                                    <input
                                        className="input"
                                        type="text"
                                        value={formData.parentName}
                                        onChange={e => updateField('parentName', e.target.value)}
                                        placeholder="Parent name"
                                    />
                                </div>
                                <div className="field-group">
                                    <div className="field-label field-required">
                                        <span className="label-en">Mobile Number</span>
                                        <span className="label-te">మొబైల్ సంఖ్య</span>
                                    </div>
                                    <input
                                        className="input"
                                        type="tel"
                                        maxLength="10"
                                        value={formData.parentMobile}
                                        onChange={e => updateField('parentMobile', e.target.value)}
                                        placeholder="10-digit number"
                                    />
                                </div>
                                <div className="field-group">
                                    <div className="field-label field-required">
                                        <span className="label-en">Anganwadi Centre</span>
                                        <span className="label-te">అంగన్‌వాడీ కేంద్రం</span>
                                    </div>
                                    <div className="select-wrapper">
                                        <select
                                            className="input select-input"
                                            value={formData.anganwadiCentre}
                                            onChange={e => updateField('anganwadiCentre', e.target.value)}
                                        >
                                            <option value="">Select centre</option>
                                            {ANGANWADI_CENTRES.map((c, i) => (
                                                <option key={i} value={c.name}>{c.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                <div className="field-group">
                                    <div className="field-label">
                                        <span className="label-en">GPS Location</span>
                                        <span className="label-te">GPS స్థానం</span>
                                    </div>
                                    <div className="flex flex-gap-sm">
                                        <button
                                            type="button"
                                            className={`btn ${formData.auto_location_captured ? 'btn-success' : 'btn-secondary'} flex-grow`}
                                            onClick={handleLiveLocation}
                                            disabled={locationLoading}
                                            style={{ height: '42px' }}
                                        >
                                            {locationLoading ? 'Detecting...' : (formData.auto_location_captured ? '✓ Location Captured' : 'Capture Live Location')}
                                        </button>
                                    </div>
                                </div>
                                <div className="field-group w-full" style={{ gridColumn: '1 / -1' }}>
                                    <div className="field-label field-required">
                                        <span className="label-en">Permanent Address</span>
                                        <span className="label-te">స్థిర చిరునామా</span>
                                    </div>
                                    <textarea
                                        className="input"
                                        style={{ height: '70px', padding: '12px', resize: 'none' }}
                                        value={formData.address}
                                        onChange={e => updateField('address', e.target.value)}
                                        placeholder="Full address details"
                                    />
                                </div>
                            </div>
                        )}

                        {/* Step 2: Photo & Review */}
                        {step === 2 && (
                            <div className="step-content">
                                <div className="form-section-divider" style={{ borderBottomColor: 'var(--border)' }}><span>FINAL REVIEW | తుది సమీక్ష</span></div>
                                <div className="flex flex-gap-lg" style={{ alignItems: 'flex-start' }}>
                                    <div
                                        style={{
                                            width: '180px', height: '220px',
                                            border: '2px dashed var(--border)', borderRadius: '12px',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            cursor: 'pointer', overflow: 'hidden', background: '#FAFAFA',
                                            transition: 'border-color 0.2s'
                                        }}
                                        onClick={() => document.getElementById('photo-input').click()}
                                        onMouseOver={e => e.currentTarget.style.borderColor = 'var(--google-blue)'}
                                        onMouseOut={e => e.currentTarget.style.borderColor = 'var(--border)'}
                                    >
                                        {photo ? (
                                            <img src={URL.createObjectURL(photo)} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        ) : (
                                            <div className="text-center" style={{ padding: '1rem' }}>
                                                <div style={{ fontSize: '2.5rem', marginBottom: '10px' }}>📸</div>
                                                <div className="t-label" style={{ fontSize: '0.75rem', color: '#666' }}>Upload Photo<br /><span className="te">ఫోటోను అప్‌లోడ్ చేయండి</span></div>
                                            </div>
                                        )}
                                        <input type="file" id="photo-input" hidden accept="image/*" onChange={e => setPhoto(e.target.files[0])} />
                                    </div>

                                    <div className="flex-grow grid grid-2" style={{ gap: '1.5rem', background: '#F8F9FA', padding: '1.5rem', borderRadius: '12px' }}>
                                        <div className="review-item">
                                            <div className="t-label" style={{ fontSize: '0.7rem', color: '#70757a', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Full Name | పేరు</div>
                                            <div style={{ fontWeight: 500, fontSize: '1rem', marginTop: '4px' }}>{formData.name}</div>
                                        </div>
                                        <div className="review-item">
                                            <div className="t-label" style={{ fontSize: '0.7rem', color: '#70757a', textTransform: 'uppercase' }}>DOB | పుట్టిన తేదీ</div>
                                            <div style={{ fontWeight: 500, marginTop: '4px' }}>{formData.dob}</div>
                                        </div>
                                        <div className="review-item">
                                            <div className="t-label" style={{ fontSize: '0.7rem', color: '#70757a', textTransform: 'uppercase' }}>Parent | తల్లిదండ్రి</div>
                                            <div style={{ fontWeight: 500, marginTop: '4px' }}>{formData.parentName}</div>
                                        </div>
                                        <div className="review-item">
                                            <div className="t-label" style={{ fontSize: '0.7rem', color: '#70757a', textTransform: 'uppercase' }}>Mobile | మొబైల్</div>
                                            <div style={{ fontWeight: 500, marginTop: '4px' }}>{formData.parentMobile}</div>
                                        </div>
                                        <div className="review-item" style={{ gridColumn: '1 / -1' }}>
                                            <div className="t-label" style={{ fontSize: '0.7rem', color: '#70757a', textTransform: 'uppercase' }}>Centre | కేంద్రం</div>
                                            <div style={{ fontSize: '0.85rem', marginTop: '4px' }}>{formData.anganwadiCentre}</div>
                                        </div>
                                        <div className="review-item" style={{ gridColumn: '1 / -1' }}>
                                            <div className="t-label" style={{ fontSize: '0.7rem', color: '#70757a', textTransform: 'uppercase' }}>Address | చిరునామా</div>
                                            <div style={{ fontSize: '0.85rem', marginTop: '4px', lineHeight: '1.4' }}>{formData.address}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="card-footer" style={{ background: '#FFF', padding: '1.5rem 2rem', borderTop: '1px solid #F1F3F4', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                    {step > 0 && (
                        <button className="btn btn-secondary" style={{ padding: '0 24px', borderRadius: '100px' }} onClick={() => setStep(s => s - 1)}>
                            Back
                        </button>
                    )}
                    {step < 2 ? (
                        <button
                            className="btn btn-primary"
                            style={{ padding: '0 32px', borderRadius: '100px', background: 'var(--google-blue)', border: 'none' }}
                            onClick={() => setStep(s => s + 1)}
                            disabled={!canNext()}
                        >
                            Continue
                        </button>
                    ) : (
                        <button
                            className="btn btn-primary"
                            style={{ padding: '0 40px', borderRadius: '100px', background: 'var(--google-green)', border: 'none', minWidth: '180px' }}
                            onClick={handleSubmit}
                            disabled={loading}
                        >
                            {loading ? 'Processing...' : 'Complete & Save'}
                        </button>
                    )}
                </div>
            </div>
        </div >
    )
}

export default ChildRegistration
