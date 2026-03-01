import React, { useState, useEffect } from 'react'
import { Map, Navigation, MapPin, Building2, Hospital } from 'lucide-react'
import api from '../../../utils/apiConfig'

let GoogleMap, LoadScript, Marker

try {
    const gm = require('@react-google-maps/api')
    GoogleMap = gm.GoogleMap
    LoadScript = gm.LoadScript
    Marker = gm.Marker
} catch (e) {
    // Fallback if library not available
}

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''
const DEFAULT_CENTER = { lat: 17.3850, lng: 78.4867 }
const containerStyle = { width: '100%', height: '500px', borderRadius: '4px' }

const ParentMapModule = () => {
    const [child, setChild] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetch = async () => {
            try {
                const resp = await api.get('/api/parent/child-profile')
                if (resp.data.success) setChild(resp.data.child)
            } catch (e) {
                console.error(e)
            } finally {
                setLoading(false)
            }
        }
        fetch()
    }, [])

    if (loading) return <div className="loading-bar"></div>

    return (
        <div className="page-content">
            <div className="t-section-hdr mb-3">
                Map & Healthcare Locations
                <span className="te" style={{ marginLeft: '8px', color: '#666' }}>మ్యాప్ మరియు ఆరోగ్య కేంద్రాలు</span>
            </div>

            {/* Location Info Strip */}
            <div className="grid grid-3 flex-gap-md mb-3">
                <div className="card">
                    <div className="card-header">
                        <h4 className="card-title">Residential Address</h4>
                        <MapPin size={16} color="var(--teal)" />
                    </div>
                    <div className="card-body">
                        <span className="t-label">చిరునామా</span>
                        <p className="t-body" style={{ fontSize: '0.85rem', marginTop: '4px' }}>{child?.address || 'N/A'}</p>
                    </div>
                </div>

                <div className="card">
                    <div className="card-header">
                        <h4 className="card-title">Anganwadi Centre</h4>
                        <Building2 size={16} color="var(--teal)" />
                    </div>
                    <div className="card-body">
                        <span className="t-label">అంగన్‌వాడీ కేంద్రం</span>
                        <p className="t-body t-mono" style={{ fontSize: '0.85rem', marginTop: '4px' }}>{child?.anganwadi_centre || 'N/A'}</p>
                    </div>
                </div>

                <div className="card">
                    <div className="card-header">
                        <h4 className="card-title">Assigned PHC</h4>
                        <Hospital size={16} color="var(--teal)" />
                    </div>
                    <div className="card-body">
                        <span className="t-label">కేటాయించిన PHC</span>
                        <p className="t-body t-mono" style={{ fontSize: '0.85rem', marginTop: '4px' }}>{child?.phc_name || 'REGIONAL CLINIC'}</p>
                    </div>
                </div>
            </div>

            {/* Map Container */}
            <div className="card" style={{ padding: '2px', backgroundColor: '#eee' }}>
                <div className="card-header" style={{ padding: '8px 16px', background: '#000', color: '#fff' }}>
                    <div className="flex align-center flex-gap-sm">
                        <Map size={14} color="var(--teal)" />
                        <span className="t-mono" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>GEOSPATIAL MONITORING VIEW</span>
                    </div>
                </div>
                <div style={{ backgroundColor: '#fff', minHeight: '500px' }}>
                    {MAPS_API_KEY && LoadScript ? (
                        <LoadScript googleMapsApiKey={MAPS_API_KEY}>
                            <GoogleMap mapContainerStyle={containerStyle} center={DEFAULT_CENTER} zoom={13}>
                                <Marker position={DEFAULT_CENTER} />
                            </GoogleMap>
                        </LoadScript>
                    ) : (
                        <div className="empty-state" style={{ height: '500px' }}>
                            <MapPin size={48} color="#ddd" strokeWidth={1} />
                            <p className="t-label">Satellite link unavailable | మ్యాప్ అందుబాటులో లేదు</p>
                            <p style={{ fontSize: '0.7rem', color: '#999', marginTop: '10px' }}>
                                Google Maps API Key is required for live tracking.
                            </p>
                            <div className="badge severity-medium mt-2">VITE_GOOGLE_MAPS_API_KEY NOT SET</div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default ParentMapModule
