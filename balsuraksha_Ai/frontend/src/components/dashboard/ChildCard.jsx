import React, { useEffect, useRef, useState } from 'react';
import { User, MapPin, Calendar, CreditCard, Edit, Trash2, ExternalLink } from 'lucide-react';
import api from '../../utils/apiConfig';

const ChildCard = ({ child, onEdit, onDelete }) => {
    const mapRef = useRef(null);
    const [mapLoaded, setMapLoaded] = useState(false);

    const loadGoogleMaps = (key) => new Promise((resolve, reject) => {
        try {
            if (window.google && window.google.maps && window.google.maps.Map) {
                return resolve(window.google.maps);
            }

            // Check if script already exists to avoid duplicates
            const existingScript = document.querySelector('script[src*="maps.googleapis.com"]');
            if (existingScript) {
                const checkInterval = setInterval(() => {
                    if (window.google && window.google.maps && window.google.maps.Map) {
                        clearInterval(checkInterval);
                        resolve(window.google.maps);
                    }
                }, 100);
                setTimeout(() => {
                    clearInterval(checkInterval);
                    reject(new Error("Maps load timeout"));
                }, 5000);
                return;
            }

            const script = document.createElement('script');
            script.src = `https://maps.googleapis.com/maps/api/js?key=${key}`;
            script.async = true;
            script.defer = true;
            script.onload = () => {
                if (window.google && window.google.maps) resolve(window.google.maps);
                else reject(new Error("Google Maps object not found after load"));
            };
            script.onerror = () => reject(new Error("Failed to load Google Maps script"));
            document.head.appendChild(script);
        } catch (e) {
            reject(e);
        }
    });

    useEffect(() => {
        let isMounted = true;
        const initMiniMap = async () => {
            if (!child.latitude || !child.longitude || !mapRef.current) return;
            try {
                const keyResp = await api.get('/api/worker/maps/key');
                if (!keyResp.data.success || !isMounted) return;
                const maps = await loadGoogleMaps(keyResp.data.key);
                if (!isMounted || !mapRef.current) return;

                const pos = { lat: Number(child.latitude), lng: Number(child.longitude) };
                const map = new maps.Map(mapRef.current, {
                    center: pos,
                    zoom: 14,
                    disableDefaultUI: true,
                    gestureHandling: 'none',
                    styles: [
                        { featureType: 'poi', stylers: [{ visibility: 'off' }] },
                        { featureType: 'transit', stylers: [{ visibility: 'off' }] }
                    ]
                });
                new maps.Marker({ position: pos, map, animation: maps.Animation.DROP });
                if (isMounted) setMapLoaded(true);
            } catch (err) {
                console.error('Mini map error:', err);
            }
        };
        initMiniMap();
        return () => { isMounted = false; };
    }, [child]);

    const formattedDOB = child.dob ? new Date(child.dob).toLocaleDateString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric'
    }) : 'N/A';

    return (
        <div className="child-premium-card fade-in">
            <div className="card-top">
                <div className="child-image-container">
                    {child.photo_url ? (
                        <img src={child.photo_url} alt={child.name} className="child-avatar-premium" />
                    ) : (
                        <div className="child-avatar-placeholder">
                            <User size={32} />
                        </div>
                    )}
                </div>
                <div className="child-basic-info">
                    <h3 className="child-name-bold">{child.name || 'Unknown Child'}</h3>
                    <span className={`risk-status-pill ${(child.status || 'unknown').toLowerCase()}`}>
                        {(child.status || 'LOW_RISK').replace('_', ' ').toUpperCase()}
                    </span>
                </div>
            </div>

            <div className="card-body">
                <div className="info-row">
                    <Calendar size={14} className="info-icon" />
                    <span>DOB: {formattedDOB}</span>
                </div>
                <div className="info-row">
                    <CreditCard size={14} className="info-icon" />
                    <span>Cert: {child.birth_certificate_number || 'Not Provided'}</span>
                </div>
                <div className="info-row">
                    <User size={14} className="info-icon" />
                    <span>Parent: {child.parent_name || 'N/A'}</span>
                </div>
                <div className="info-row address-row">
                    <MapPin size={14} className="info-icon" />
                    <span className="address-text">{child.address || 'Address not available'}</span>
                </div>
            </div>

            <div className="card-map-preview" style={{ position: 'relative' }}>
                <div ref={mapRef} style={{ width: '100%', height: '100%' }}></div>
                {!mapLoaded && (
                    <div className="map-skeleton" style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        zIndex: 2
                    }}>
                        <MapPin size={24} className="shimmer-icon" />
                        <span>Map loading...</span>
                    </div>
                )}
            </div>

            <div className="card-actions-premium">
                <button className="action-btn-p edit" onClick={() => onEdit(child)} title="Edit Record">
                    <Edit size={16} /> Edit
                </button>
                <button
                    className="action-btn-p map-btn"
                    title="Navigate on Map"
                    onClick={() => {
                        const query = (child.latitude && child.longitude)
                            ? `${child.latitude},${child.longitude}`
                            : encodeURIComponent(child.address);
                        window.open(`https://www.google.com/maps?q=${query}`, '_blank');
                    }}
                >
                    <MapPin size={16} /> Map
                </button>
                <button className="action-btn-p delete" onClick={() => onDelete(child.id)} title="Delete Record">
                    <Trash2 size={16} /> Delete
                </button>
                <button className="action-btn-p details" title="View Full Details">
                    <ExternalLink size={16} /> Details
                </button>
            </div>
        </div>
    );
};

export default ChildCard;
