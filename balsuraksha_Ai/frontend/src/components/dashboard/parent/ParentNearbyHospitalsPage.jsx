import React, { useState, useEffect } from 'react';
import { MapPin, Phone, Navigation, Info, ExternalLink, Hospital } from 'lucide-react';
import api from '../../../utils/apiConfig';
import MapComponent from './MapComponent';
import { hospitals } from '../../../utils/hospitalData';

const ParentNearbyHospitalsPage = () => {
    const [apiKey, setApiKey] = useState(null);
    const [loading, setLoading] = useState(true);
    const [mapCenter, setMapCenter] = useState({ lat: 16.5062, lng: 80.6480 });

    useEffect(() => {
        const fetchApiKey = async () => {
            try {
                const resp = await api.get('/api/parent/maps/key');
                if (resp.data.success) {
                    setApiKey(resp.data.key);
                }
            } catch (err) {
                console.error('Failed to fetch maps key:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchApiKey();
    }, []);

    const handleViewOnMap = (hospital) => {
        setMapCenter({ lat: hospital.lat, lng: hospital.lng });
        // Scroll to map container if needed
        document.getElementById('hospital-map-container')?.scrollIntoView({ behavior: 'smooth' });
    };

    const handleGetDirections = (hospital) => {
        const url = `https://www.google.com/maps/dir/?api=1&destination=${hospital.lat},${hospital.lng}`;
        window.open(url, '_blank');
    };

    const handleCall = (phone) => {
        window.location.href = `tel:${phone.replace(/\s/g, '')}`;
    };

    return (
        <div className="page-content">
            <div className="flex flex-between mb-3 align-flex-start">
                <div>
                    <div className="t-section-hdr">
                        Nearby Children Hospitals
                        <span className="te" style={{ marginLeft: '8px', color: '#666' }}>విజయవాడలో సమీప బాలల ఆసుపత్రులు</span>
                    </div>
                    <p className="t-label mt-1">Verified pediatric care centers in Vijayawada | విజయవాడలోని ధృవీకరించబడిన శిశు వైద్య కేంద్రాలు</p>
                </div>
                <div className="hospital-badge">
                    <Hospital size={16} />
                    <span>Vijayawada City | విజయవాడ నగరం</span>
                </div>
            </div>

            <div id="hospital-map-container" className="card mb-4" style={{ height: '400px', padding: 0, overflow: 'hidden', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
                {loading ? (
                    <div className="flex align-center justify-center h-full bg-light">
                        <div className="loading-spinner"></div>
                    </div>
                ) : (
                    <MapComponent centers={hospitals} apiKey={apiKey} center={mapCenter} />
                )}
            </div>

            <div className="grid grid-3 flex-gap-md">
                {hospitals.map((hospital) => (
                    <div key={hospital.id} className="card hospital-card h-full flex-column">
                        <div className="card-header pb-2" style={{ borderBottom: '1px solid #f0f0f0' }}>
                            <div className="flex align-center flex-gap-sm mb-1">
                                <div className="hospital-icon-circle">
                                    <Hospital size={18} color="white" />
                                </div>
                                <h4 className="card-title" style={{ fontSize: '1rem', color: 'var(--google-blue)' }}>{hospital.name}</h4>
                            </div>
                            <span className="te" style={{ display: 'block', fontSize: '0.8rem', color: '#666' }}>{hospital.name_te}</span>
                        </div>

                        <div className="card-body py-3 flex-grow">
                            <div className="flex align-flex-start mb-3 flex-gap-sm">
                                <MapPin size={16} color="#64748b" style={{ marginTop: '2px', flexShrink: 0 }} />
                                <div>
                                    <p className="t-body" style={{ fontSize: '0.85rem', lineHeight: '1.4' }}>{hospital.address}</p>
                                    <span className="te" style={{ fontSize: '0.75rem', color: '#888' }}>{hospital.address_te}</span>
                                </div>
                            </div>

                            <div className="flex align-center mb-3 flex-gap-sm">
                                <Phone size={16} color="#64748b" flexShrink={0} />
                                <span className="t-mono" style={{ fontSize: '0.85rem' }}>{hospital.phone}</span>
                            </div>

                            <div className="flex align-center flex-gap-xs mb-3">
                                <Info size={14} color="var(--teal)" />
                                <span className="t-label" style={{ fontSize: '0.75rem', fontWeight: '500' }}>{hospital.distance}</span>
                            </div>
                        </div>

                        <div className="card-footer pt-2 flex-column flex-gap-sm">
                            <div className="grid grid-2 flex-gap-sm">
                                <button className="btn btn-secondary btn-sm flex-center" onClick={() => handleViewOnMap(hospital)}>
                                    <MapPin size={14} className="mr-1" /> View Map | మ్యాప్
                                </button>
                                <button className="btn btn-secondary btn-sm flex-center" onClick={() => handleCall(hospital.phone)}>
                                    <Phone size={14} className="mr-1" /> Call | కాల్
                                </button>
                            </div>
                            <button className="btn btn-primary btn-sm flex-center w-full" onClick={() => handleGetDirections(hospital)}>
                                <Navigation size={14} className="mr-1" /> Get Directions | దిశలు పొందండి
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                .hospital-card {
                    transition: all 0.3s ease;
                    border: 1px solid #eef2f6;
                }
                .hospital-card:hover {
                    transform: translateY(-5px);
                    box-shadow: 0 10px 25px rgba(0,0,0,0.1);
                    border-color: var(--google-blue-light);
                }
                .hospital-icon-circle {
                    width: 32px;
                    height: 32px;
                    border-radius: 50%;
                    background: var(--google-blue);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .hospital-badge {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    background: #e1f5fe;
                    color: #01579b;
                    padding: 6px 12px;
                    border-radius: 20px;
                    font-size: 0.8rem;
                    font-weight: 600;
                }
                .flex-center {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .flex-gap-xs { gap: 4px; }
            `}} />
        </div>
    );
};

export default ParentNearbyHospitalsPage;
