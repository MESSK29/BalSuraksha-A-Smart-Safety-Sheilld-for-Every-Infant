import React, { useState, useEffect, useRef } from 'react'
import { Map as MapIcon, Navigation, Layers, ZoomIn, ZoomOut, Search } from 'lucide-react'
import api from '../../utils/apiConfig'
import { useChild } from '../../contexts/ChildContext'

const loadGoogleMaps = (key) => new Promise((resolve, reject) => {
    if (window.google && window.google.maps) return resolve(window.google.maps)
    const script = document.createElement('script')
    script.src = `https://maps.googleapis.com/maps/api/js?key=${key}&libraries=places`
    script.async = true
    script.defer = true
    script.onload = () => resolve(window.google.maps)
    script.onerror = reject
    document.head.appendChild(script)
})

const MapModule = () => {
    const { children, loading: childrenLoading, fetchChildren } = useChild()
    const [searchTerm, setSearchTerm] = useState('')
    const [mapReady, setMapReady] = useState(false)
    const mapRef = useRef(null)
    const mapInstanceRef = useRef(null)
    const markersRef = useRef([])
    const mapsLibraryRef = useRef(null)

    useEffect(() => {
        fetchChildren()
    }, [fetchChildren])

    // 1. Initial Map Setup (Only runs once)
    useEffect(() => {
        const initMapBase = async () => {
            try {
                const keyResp = await api.get('/api/worker/maps/key')
                if (!keyResp.data.success) return

                const maps = await loadGoogleMaps(keyResp.data.key)
                mapsLibraryRef.current = maps

                if (!mapRef.current) return;

                const map = new maps.Map(mapRef.current, {
                    center: { lat: 17.3850, lng: 78.4867 },
                    zoom: 8,
                    disableDefaultUI: true,
                    mapTypeControl: false
                })

                mapInstanceRef.current = map
                setMapReady(true)
            } catch (err) {
                console.error('Map load failed', err)
            }
        }
        initMapBase()
    }, [])

    // 2. Marker Management (Runs when children or mapReady changes)
    useEffect(() => {
        if (!mapReady || !mapInstanceRef.current || !mapsLibraryRef.current) return

        const maps = mapsLibraryRef.current
        const map = mapInstanceRef.current

        // Clear existing markers
        markersRef.current.forEach(m => m.setMap(null))
        markersRef.current = []

        // Add fresh markers
        const bounds = new maps.LatLngBounds()
        let hasValidCoords = false

        children.forEach(c => {
            if (c.latitude && c.longitude) {
                const pos = { lat: Number(c.latitude), lng: Number(c.longitude) }
                const mk = new maps.Marker({
                    position: pos,
                    map,
                    title: c.name,
                    icon: {
                        path: maps.SymbolPath.CIRCLE,
                        fillColor: c.status === 'high_risk' ? 'var(--coral)' : 'var(--teal)',
                        fillOpacity: 1,
                        strokeWeight: 2,
                        strokeColor: '#ffffff',
                        scale: 9
                    }
                })

                const info = new maps.InfoWindow({
                    content: `
                        <div style="padding: 8px; font-family: sans-serif;">
                            <div style="font-weight:600; font-size: 1.1rem; margin-bottom: 4px;">${c.name}</div>
                            <div style="color: #64748b; font-size: 0.9rem;">${c.address || 'No address'}</div>
                            <div style="margin-top: 8px; font-size: 0.8rem; font-weight: bold; color: ${c.status === 'high_risk' ? '#FF9398' : '#49C5B6'}">
                                Status: ${c.status?.replace('_', ' ').toUpperCase() || 'NORMAL'}
                            </div>
                        </div>
                    `
                })

                mk.addListener('click', () => {
                    info.open(map, mk)
                })

                markersRef.current.push(mk)
                bounds.extend(pos)
                hasValidCoords = true
            }
        })

        if (hasValidCoords && children.length > 0) {
            map.fitBounds(bounds)
            // Prevent too much zoom on single marker
            if (map.getZoom() > 15) map.setZoom(15)
        }

    }, [children, mapReady])

    const handlePanToChild = (child) => {
        if (mapInstanceRef.current && child.latitude && child.longitude) {
            const pos = { lat: Number(child.latitude), lng: Number(child.longitude) }
            mapInstanceRef.current.panTo(pos)
            mapInstanceRef.current.setZoom(16)
        }
    }

    const handleZoom = (delta) => {
        if (mapInstanceRef.current) {
            const currentZoom = mapInstanceRef.current.getZoom()
            mapInstanceRef.current.setZoom(currentZoom + delta)
        }
    }

    const toggleMapType = () => {
        if (mapInstanceRef.current) {
            const currentType = mapInstanceRef.current.getMapTypeId()
            mapInstanceRef.current.setMapTypeId(currentType === 'roadmap' ? 'satellite' : 'roadmap')
        }
    }

    const filteredChildren = children.filter(c =>
        (c.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.address && c.address.toLowerCase().includes(searchTerm.toLowerCase()))
    )

    return (
        <div className="page-content">
            <div className="flex-between mb-3">
                <div className="t-section-hdr">
                    Map & Mobility
                    <span className="te" style={{ color: '#555', marginLeft: '8px' }}>మ్యాప్ మరియు మొబిలిటీ</span>
                </div>
                <div style={{ position: 'relative' }}>
                    <input
                        className="input"
                        style={{ height: '36px', paddingLeft: '32px', width: '240px' }}
                        type="text"
                        placeholder="Search child... | వెతకండి"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#999', fontSize: '0.9rem' }}>⌕</span>
                </div>
            </div>

            <div className="maps-layout card" style={{ padding: 0, overflow: 'hidden' }}>
                <div className="maps-sidebar" style={{ background: 'var(--surface)', borderRight: '1px solid var(--divider)' }}>
                    <div className="card-header pb-2"><div className="card-title" style={{ fontSize: '0.85rem' }}>Child Locations <span className="te">స్థానాలు</span></div></div>
                    <div className="maps-child-list" style={{ maxHeight: '500px', overflowY: 'auto' }}>
                        {filteredChildren.filter(c => c.latitude).length > 0 ? (
                            filteredChildren.filter(c => c.latitude).map(c => (
                                <div
                                    key={c.id}
                                    className="maps-child-item"
                                    onClick={() => handlePanToChild(c)}
                                    style={{ cursor: 'pointer', transition: 'background 0.2s' }}
                                >
                                    <div className="child-marker-info">
                                        <strong>{c.name}</strong>
                                        <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>{c.address?.slice(0, 30)}...</span>
                                    </div>
                                    <Navigation size={14} className="nav-icon" />
                                </div>
                            ))
                        ) : (
                            <div className="zero-state" style={{ padding: '20px', textAlign: 'center' }}>
                                No children with GPS data found
                            </div>
                        )}
                        <div style={{ marginTop: 'auto', padding: '12px', borderTop: '1px solid var(--divider)' }}>
                            <button className="btn btn-secondary w-full" style={{ height: '34px', fontSize: '0.78rem' }}>
                                Centre Location | కేంద్రస్థానం
                            </button>
                        </div>
                    </div>
                </div>

                <div className="map-view-wrapper" style={{ flex: 1, position: 'relative', height: '600px' }}>
                    <div className="map-ref-container" ref={mapRef} style={{ width: '100%', height: '100%' }}></div>

                    {!mapReady && (
                        <div className="map-placeholder" style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                            height: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: '#f1f5f9',
                            zIndex: 5
                        }}>
                            <MapIcon size={48} color="#94a3b8" />
                            <p style={{ marginTop: '12px', color: '#64748b', textAlign: 'center' }}>
                                Google Maps Integration<br />
                                <small>Map engine loading...</small>
                            </p>
                        </div>
                    )}

                    {/* Integrated Controls */}
                    {mapReady && (
                        <>
                            <div className="map-controls" style={{ position: 'absolute', right: '12px', top: '12px', display: 'flex', flexDirection: 'column', gap: '8px', zIndex: 10 }}>
                                <button onClick={() => handleZoom(1)} className="control-btn" style={{ padding: '8px', background: 'white', borderRadius: '4px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', cursor: 'pointer' }}><ZoomIn size={18} /></button>
                                <button onClick={() => handleZoom(-1)} className="control-btn" style={{ padding: '8px', background: 'white', borderRadius: '4px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', cursor: 'pointer' }}><ZoomOut size={18} /></button>
                                <button onClick={toggleMapType} title="Toggle Satellite" className="control-btn" style={{ padding: '8px', background: 'white', borderRadius: '4px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', cursor: 'pointer' }}><Layers size={18} /></button>
                            </div>

                            <div className="map-info-overlay" style={{ position: 'absolute', left: '12px', bottom: '12px', display: 'flex', gap: '12px', zIndex: 10 }}>
                                <div className="overlay-stat" style={{ padding: '10px 16px', background: 'var(--black)', color: '#FFF', borderRadius: '4px', display: 'flex', flexDirection: 'column' }}>
                                    <strong style={{ fontSize: '1.1rem', fontFamily: 'var(--font-mono)' }}>{children.filter(c => c.latitude).length}</strong>
                                    <span style={{ fontSize: '0.6rem', textTransform: 'uppercase', color: 'rgba(255,255,255,0.6)', letterSpacing: '0.05em' }}>Total Markers</span>
                                </div>
                                <div className="overlay-stat" style={{ padding: '10px 16px', background: 'var(--black)', color: '#FFF', borderLeft: '3px solid var(--coral)', borderRadius: '4px', display: 'flex', flexDirection: 'column' }}>
                                    <strong style={{ fontSize: '1.1rem', color: 'var(--coral)', fontFamily: 'var(--font-mono)' }}>{children.filter(c => c.status === 'high_risk').length}</strong>
                                    <span style={{ fontSize: '0.6rem', textTransform: 'uppercase', color: 'rgba(255,255,255,0.6)', letterSpacing: '0.05em' }}>High Risk</span>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}


export default MapModule
