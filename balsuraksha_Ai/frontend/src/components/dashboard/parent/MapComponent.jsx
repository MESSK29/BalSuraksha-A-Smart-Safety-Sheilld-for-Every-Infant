import React, { useState, useCallback } from 'react';
import { GoogleMap, useJsApiLoader, Marker, InfoWindow } from '@react-google-maps/api';

const containerStyle = {
    width: '100%',
    height: '100%',
    borderRadius: '12px'
};

const MapComponent = ({ centers, apiKey, center }) => {
    const { isLoaded } = useJsApiLoader({
        id: 'google-map-script',
        googleMapsApiKey: apiKey
    });

    const [selectedCenter, setSelectedCenter] = useState(null);

    const onMarkerClick = (center) => {
        setSelectedCenter(center);
    };

    return isLoaded ? (
        <GoogleMap
            mapContainerStyle={containerStyle}
            center={center || { lat: 16.5062, lng: 80.6480 }}
            zoom={13}
            options={{
                styles: [
                    {
                        "featureType": "poi",
                        "stylers": [{ "visibility": "off" }]
                    }
                ],
                mapTypeControl: false,
                streetViewControl: false,
                fullscreenControl: true
            }}
        >
            {centers.map((hospital) => (
                <Marker
                    key={hospital.id}
                    position={{ lat: hospital.lat, lng: hospital.lng }}
                    onClick={() => onMarkerClick(hospital)}
                    icon={{
                        url: 'https://maps.google.com/mapfiles/ms/icons/red-dot.png'
                    }}
                />
            ))}

            {selectedCenter && (
                <InfoWindow
                    position={{ lat: selectedCenter.lat, lng: selectedCenter.lng }}
                    onCloseClick={() => setSelectedCenter(null)}
                >
                    <div style={{ padding: '8px', maxWidth: '200px' }}>
                        <h4 style={{ margin: '0 0 4px 0', fontSize: '14px', color: 'var(--google-blue)' }}>{selectedCenter.name}</h4>
                        <p style={{ margin: '0 0 8px 0', fontSize: '12px', color: '#666' }}>{selectedCenter.address}</p>
                        <a
                            href={`https://www.google.com/maps/dir/?api=1&destination=${selectedCenter.lat},${selectedCenter.lng}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                                display: 'inline-block',
                                padding: '4px 12px',
                                backgroundColor: 'var(--google-blue)',
                                color: 'white',
                                borderRadius: '4px',
                                textDecoration: 'none',
                                fontSize: '11px'
                            }}
                        >
                            Get Directions | దిశలు పొందండి
                        </a>
                    </div>
                </InfoWindow>
            )}
        </GoogleMap>
    ) : (
        <div className="flex align-center justify-center h-full">
            <div className="loading-spinner"></div>
        </div>
    );
};

export default MapComponent;
