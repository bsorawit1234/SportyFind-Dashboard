import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { MapContainer, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { getLocationAutocomplete, getPlaceDetails, reverseGeocode, type LocationPrediction } from '../api';

interface LocationPickerProps {
  onLocationSelect: (location: { name: string; latitude: number; longitude: number; formattedAddress: string }) => void;
  onClose: () => void;
}

// Default center: Bangkok (adjust as necessary)
const DEFAULT_CENTER = { lat: 13.7563, lng: 100.5018 };

const MapEvents: React.FC<{ onMapIdle: (lat: number, lng: number) => void }> = ({ onMapIdle }) => {
  const map = useMapEvents({
    dragend: () => {
      const center = map.getCenter();
      onMapIdle(center.lat, center.lng);
    },
    zoomend: () => {
      const center = map.getCenter();
      onMapIdle(center.lat, center.lng);
    }
  });
  return null;
};

const MapController: React.FC<{ center: { lat: number, lng: number } | null }> = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView([center.lat, center.lng], map.getZoom(), { animate: true });
    }
  }, [center, map]);
  return null;
};

const LocationPicker: React.FC<LocationPickerProps> = ({ onLocationSelect, onClose }) => {
  const [center, setCenter] = useState(DEFAULT_CENTER);
  const [mapCenter, setMapCenter] = useState<{lat: number, lng: number} | null>(null);
  
  const [address, setAddress] = useState('Loading address...');
  const [placeName, setPlaceName] = useState('Selected Location');
  const [isReverseGeocoding, setIsReverseGeocoding] = useState(false);

  // Autocomplete State
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<LocationPrediction[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Debounce Autocomplete
  useEffect(() => {
    if (!searchQuery) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(() => {
      setIsSearching(true);
      getLocationAutocomplete(searchQuery)
        .then(setSuggestions)
        .catch(console.error)
        .finally(() => setIsSearching(false));
    }, 400);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSuggestionClick = async (placeId: string, mainText: string) => {
    setSuggestions([]);
    setSearchQuery(mainText);
    try {
      const details = await getPlaceDetails(placeId);
      setPlaceName(details.name || mainText);
      setAddress(details.formattedAddress);
      setCenter({ lat: details.latitude, lng: details.longitude });
      setMapCenter({ lat: details.latitude, lng: details.longitude });
    } catch (err) {
      console.error("Failed to get place details", err);
    }
  };

  const handleMapIdle = async (lat: number, lng: number) => {
    setCenter({ lat, lng });
    setIsReverseGeocoding(true);
    setAddress('Locating...');
    try {
      const result = await reverseGeocode(lat, lng);
      // Fallback name if reverse geocoding doesn't provide a short name, or use address
      setPlaceName("Pinned Location");
      setAddress(result.address || "Unknown Address");
    } catch (err) {
      console.error(err);
      setAddress('Failed to locate address');
    } finally {
      setIsReverseGeocoding(false);
    }
  };

  const handleMyLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          setMapCenter({ lat, lng });
          handleMapIdle(lat, lng);
        },
        (err) => console.error("Geolocation error", err),
        { enableHighAccuracy: true }
      );
    } else {
      alert("Geolocation is not supported by your browser");
    }
  };

  const handleConfirm = () => {
    onLocationSelect({
      name: placeName,
      latitude: center.lat,
      longitude: center.lng,
      formattedAddress: address
    });
  };

  // Center pin overlay styles
  const pinStyle: React.CSSProperties = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -100%)',
    zIndex: 1000,
    pointerEvents: 'none',
    fontSize: '36px',
    lineHeight: '1',
    textShadow: '0 2px 4px rgba(0,0,0,0.3)'
  };

  return createPortal(
    <div className="location-picker-overlay overlay-animate" style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
      backgroundColor: 'white', zIndex: 2000, display: 'flex', flexDirection: 'column'
    }}>
      {/* Top Search Bar */}
      <div style={{ padding: '15px', borderBottom: '1px solid #ddd', position: 'relative', zIndex: 2001, backgroundColor: 'white' }}>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={onClose} style={{ border: 'none', background: 'none', fontSize: '24px', cursor: 'pointer' }}>✕</button>
          <div style={{ flex: 1, position: 'relative' }}>
            <input 
              type="text" 
              className="form-input" 
              placeholder="Search for a location..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ width: '100%', boxSizing: 'border-box' }}
            />
            {isSearching && <div style={{ fontSize: '12px', marginTop: '4px' }}>Searching...</div>}
            {suggestions.length > 0 && (
              <ul style={{
                position: 'absolute', top: '100%', left: 0, right: 0, 
                backgroundColor: 'white', border: '1px solid #ccc', borderRadius: '4px',
                margin: 0, padding: 0, listStyle: 'none', maxHeight: '200px', overflowY: 'auto',
                boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
              }}>
                {suggestions.map((s) => (
                  <li key={s.placeId} onClick={() => handleSuggestionClick(s.placeId, s.mainText)}
                      style={{ padding: '10px', borderBottom: '1px solid #eee', cursor: 'pointer' }}>
                    <div style={{ fontWeight: 'bold' }}>{s.mainText}</div>
                    <div style={{ fontSize: '12px', color: '#666' }}>{s.secondaryText}</div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Map Container */}
      <div style={{ flex: 1, position: 'relative' }}>
        <MapContainer center={[DEFAULT_CENTER.lat, DEFAULT_CENTER.lng]} zoom={15} style={{ height: '100%', width: '100%' }} zoomControl={false}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapEvents onMapIdle={handleMapIdle} />
          <MapController center={mapCenter} />
        </MapContainer>
        
        {/* Fixed Center Pin */}
        <div style={pinStyle}>📍</div>

        {/* My Location Button */}
        <button 
          onClick={handleMyLocation}
          style={{
            position: 'absolute', bottom: '20px', right: '20px', zIndex: 1000,
            backgroundColor: 'white', border: 'none', borderRadius: '50%',
            width: '40px', height: '40px', boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
            cursor: 'pointer', fontSize: '20px'
          }}
          title="My Location"
        >
          🎯
        </button>
      </div>

      {/* Bottom Info Sheet */}
      <div style={{ padding: '20px', backgroundColor: 'white', borderTop: '1px solid #eee', boxShadow: '0 -2px 10px rgba(0,0,0,0.05)', zIndex: 2001 }}>
        <h3 style={{ margin: '0 0 5px 0', fontSize: '18px' }}>{placeName}</h3>
        <p style={{ margin: '0 0 15px 0', color: '#666', fontSize: '14px', minHeight: '20px' }}>
          {isReverseGeocoding ? 'Fetching address...' : address}
        </p>
        <button 
          className="btn btn-primary" 
          style={{ width: '100%', padding: '12px', fontSize: '16px' }}
          onClick={handleConfirm}
          disabled={isReverseGeocoding}
        >
          Confirm Location
        </button>
      </div>
    </div>,
    document.body
  );
};

export default LocationPicker;
