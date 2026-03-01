import React, { useState, useEffect } from 'react'
import { User, Calendar, MapPin, Phone, Mail, Edit2, Save, X, Camera, Lock, Activity, ShieldCheck, Map } from 'lucide-react'
import api from '../../../utils/apiConfig'

const ParentChildProfile = () => {
    const [child, setChild] = useState(null)
    const [loading, setLoading] = useState(true)
    const [editing, setEditing] = useState(false)
    const [locationLoading, setLocationLoading] = useState(false)
    const [form, setForm] = useState({ address: '', parentMobile: '' })

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const resp = await api.get('/api/parent/child-profile')
                if (resp.data.success && resp.data.child) {
                    setChild(resp.data.child)
                    setForm({ address: resp.data.child.address || '', parentMobile: resp.data.child.parent_mobile || '' })
                }
            } catch (e) {
                console.error('Profile fetch error', e)
            } finally {
                setLoading(false)
            }
        }
        fetchProfile()
    }, [])

    const handleSave = async () => {
        try {
            await api.put('/api/parent/child-profile', form)
            setChild({ ...child, address: form.address, parent_mobile: form.parentMobile })
            setEditing(false)
        } catch (e) {
            console.error('Update error', e)
        }
    }

    const handleLiveLocationParent = () => {
        if (!navigator.geolocation) {
            alert('Geolocation not supported on this device | ఈ పరికరంలో జియోలోకేషన్ సపోర్ట్ చేయబడదు')
            return
        }

        if (typeof window.google === 'undefined' || !window.google.maps) {
            alert('Google Maps API not loaded. Refresh page. | Google Maps API లోడ్ అయ్యలేదు')
            return
        }

        setLocationLoading(true)
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const lat = pos.coords.latitude
                const lng = pos.coords.longitude
                try {
                    const geocoder = new window.google.maps.Geocoder()
                    geocoder.geocode({ location: { lat, lng } }, (results, status) => {
                        if (status === 'OK' && results && results[0]) {
                            const formattedAddress = results[0].formatted_address
                            setForm(prev => ({
                                ...prev,
                                address: formattedAddress,
                                latitude: lat,
                                longitude: lng,
                                auto_location_captured: 1,
                                location_captured_by_role: 'parent',
                                location_timestamp: new Date().toISOString()
                            }))
                            setLocationLoading(false)
                        } else {
                            alert('Location capture failed | స్థానాన్ని పొందడం విఫలమైంది')
                            setLocationLoading(false)
                        }
                    })
                } catch (e) {
                    setLocationLoading(false)
                }
            },
            (err) => {
                setLocationLoading(false)
                alert('Location permission denied or unavailable | స్థాన అనుమతి నిరాకరించబడింది')
            },
            { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
        )
    }

    const handlePhotoUpload = async (e) => {
        const file = e.target.files[0]
        if (!file) return
        const formData = new FormData()
        formData.append('photo', file)
        try {
            await api.put('/api/parent/child-profile', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            })
            const resp = await api.get('/api/parent/child-profile')
            if (resp.data.success) setChild(resp.data.child)
        } catch (e) {
            console.error('Photo upload error', e)
        }
    }

    if (loading) return <div className="loading-bar"></div>

    if (!child) {
        return (
            <div className="page-content">
                <div className="empty-state card">
                    <User size={48} color="var(--teal)" strokeWidth={1} />
                    <p className="t-label">No registration profile found.</p>
                </div>
            </div>
        )
    }

    return (
        <div className="page-content">
            <div className="flex flex-between mb-3">
                <div className="t-section-hdr">
                    Child Profile
                    <span className="te" style={{ marginLeft: '8px', color: '#666' }}>శిశువు సమాచారం</span>
                </div>
                {!editing ? (
                    <button className="btn btn-primary" onClick={() => setEditing(true)}>
                        <Edit2 size={14} className="mr-1" />
                        Edit Profile | మార్చు
                    </button>
                ) : (
                    <div className="flex flex-gap-sm">
                        <button className="btn btn-primary" onClick={handleSave}>
                            <Save size={14} className="mr-1" />
                            Save Changes | సేవ్
                        </button>
                        <button className="btn btn-secondary" onClick={() => setEditing(false)}>
                            <X size={14} className="mr-1" />
                            Cancel
                        </button>
                    </div>
                )}
            </div>

            <div className="grid grid-3 flex-gap-lg">
                {/* Profile Card Sidebar */}
                <div className="flex flex-col flex-gap-md">
                    <div className="card text-center">
                        <div className="card-body">
                            <div style={{ position: 'relative', width: '120px', height: '120px', margin: '0 auto 16px' }}>
                                {child.photo_url ? (
                                    <img src={child.photo_url} alt={child.name} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--teal)' }} />
                                ) : (
                                    <div style={{ width: '100%', height: '100%', borderRadius: '50%', backgroundColor: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <User size={64} color="#ccc" />
                                    </div>
                                )}
                                <label style={{ position: 'absolute', bottom: '0', right: '0', width: '32px', height: '32px', backgroundColor: 'var(--teal)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff', border: '2px solid #fff' }}>
                                    <Camera size={16} />
                                    <input type="file" accept="image/*" onChange={handlePhotoUpload} hidden />
                                </label>
                            </div>
                            <h3 className="card-title t-mono" style={{ fontSize: '1.25rem', marginBottom: '4px' }}>{child.name.toUpperCase()}</h3>
                            <span className={`badge ${child.status === 'high_risk' ? 'severity-high' : child.status === 'medium_risk' ? 'severity-medium' : 'severity-low'}`} style={{ marginBottom: '16px' }}>
                                {child.status?.replace('_', ' ').toUpperCase() || 'LOW RISK'}
                            </span>

                            <div className="divider mb-2"></div>

                            <div className="flex flex-between mb-1">
                                <span className="t-label">ID Number | ఐడి</span>
                                <span className="t-mono" style={{ fontSize: '0.8rem' }}>#{(child.id || '---').toString().slice(-6).toUpperCase()}</span>
                            </div>
                            <div className="flex flex-between">
                                <span className="t-label">Gender | లింగం</span>
                                <span className="t-data" style={{ fontSize: '0.8rem' }}>{child.gender?.toUpperCase()}</span>
                            </div>
                        </div>
                    </div>

                    <div className="card">
                        <div className="card-header">
                            <h4 className="card-title">Organization Info</h4>
                            <ShieldCheck size={16} color="var(--teal)" />
                        </div>
                        <div className="card-body">
                            <div className="flex flex-col mb-1">
                                <span className="t-label">Anganwadi Centre | అంగన్‌వాడీ</span>
                                <span className="t-body" style={{ fontSize: '0.85rem' }}>{child.anganwadi_centre || 'N/A'}</span>
                            </div>
                            <div className="flex flex-col">
                                <span className="t-label">Assigned PHC | కేటాయించిన PHC</span>
                                <span className="t-body" style={{ fontSize: '0.85rem' }}>{child.phc_name || 'REGIONAL MEDICAL CENTER'}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Details Section */}
                <div className="grid-cell-2 flex flex-col flex-gap-md">
                    <div className="card">
                        <div className="card-header">
                            <h4 className="card-title">Vital Statistics | కీలక గణాంకాలు</h4>
                            <Activity size={16} color="var(--teal)" />
                        </div>
                        <div className="card-body p-0">
                            <div className="grid grid-2">
                                <div className="p-2" style={{ borderRight: '1px solid #eee', borderBottom: '1px solid #eee' }}>
                                    <span className="t-label">Current Weight | బరువు</span>
                                    <div className="t-mono" style={{ fontSize: '1.25rem', color: 'var(--teal)' }}>{child.current_weight || '--'} <span style={{ fontSize: '0.75rem', color: '#999' }}>KG</span></div>
                                </div>
                                <div className="p-2" style={{ borderBottom: '1px solid #eee' }}>
                                    <span className="t-label">Current Height | ఎత్తు</span>
                                    <div className="t-mono" style={{ fontSize: '1.25rem', color: 'var(--teal)' }}>{child.current_height || '--'} <span style={{ fontSize: '0.75rem', color: '#999' }}>CM</span></div>
                                </div>
                                <div className="p-2" style={{ borderRight: '1px solid #eee' }}>
                                    <span className="t-label">Date of Birth | పుట్టిన తేదీ</span>
                                    <div className="t-mono" style={{ fontSize: '1.1rem' }}>{child.dob || '--'}</div>
                                </div>
                                <div className="p-2">
                                    <span className="t-label">Age Index | వయస్సు</span>
                                    <div className="t-mono" style={{ fontSize: '1.1rem' }}>{child.age || 'N/A'}</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="card">
                        <div className="card-header">
                            <h4 className="card-title">Contact & Location | చిరునామా</h4>
                            <MapPin size={16} color="var(--teal)" />
                        </div>
                        <div className="card-body">
                            <div className="form-group mb-2">
                                <label className="t-label">Parent Contact Number | ఫోన్ నంబర్</label>
                                {editing ? (
                                    <input
                                        type="text"
                                        value={form.parentMobile}
                                        onChange={e => setForm({ ...form, parentMobile: e.target.value })}
                                        className="input-text t-mono"
                                        style={{ letterSpacing: '2px' }}
                                    />
                                ) : (
                                    <span className="t-data t-mono" style={{ letterSpacing: '1px' }}>{child.parent_mobile || '---'}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label className="t-label">Residential Address | నివాస చిరునామా</label>
                                {editing ? (
                                    <div className="flex flex-col flex-gap-sm">
                                        <textarea
                                            value={form.address}
                                            onChange={e => setForm({ ...form, address: e.target.value })}
                                            className="input-text"
                                            rows={3}
                                            placeholder="Enter complete address... | పూర్తి చిరునామాను నమోదు చేయండి..."
                                        />
                                        <button
                                            type="button"
                                            className="btn btn-secondary btn-sm"
                                            onClick={handleLiveLocationParent}
                                            disabled={locationLoading}
                                            style={{ alignSelf: 'flex-start' }}
                                        >
                                            <Map size={12} className="mr-1" />
                                            {locationLoading ? 'Fetching GPS...' : 'Update Live Location | స్థానం నవీకరణ'}
                                        </button>
                                    </div>
                                ) : (
                                    <p className="t-body" style={{ color: '#555', lineHeight: '1.6' }}>{child.address || 'Address information not registered.'}</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ParentChildProfile
