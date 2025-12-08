import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleMap, useJsApiLoader, Marker, Autocomplete } from '@react-google-maps/api';
import { GOOGLE_MAPS_CONFIG, validateGoogleMapsConfig } from '../../config/googleMaps';
import locationService from '../../services/locationService';
import { Search, MapPin, Navigation, Loader2 } from 'lucide-react';

const LocationPicker = ({ 
  onLocationSelect, 
  initialLocation = null, 
  height = '400px',
  showSearch = true,
  showCurrentLocation = true,
  placeholder = 'Search for a location...',
  className = ''
}) => {
  const [location, setLocation] = useState(initialLocation);
  const [address, setAddress] = useState(initialLocation?.address || '');
  const [isLoading, setIsLoading] = useState(false);
  const [isGettingCurrentLocation, setIsGettingCurrentLocation] = useState(false);
  const [searchPredictions, setSearchPredictions] = useState([]);
  const [showPredictions, setShowPredictions] = useState(false);
  const [error, setError] = useState('');
  
  const mapRef = useRef(null);
  const autocompleteRef = useRef(null);
  const searchInputRef = useRef(null);
  const sessionTokenRef = useRef(null);

  // Load Google Maps API
  const { isLoaded: isMapsLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: GOOGLE_MAPS_CONFIG.API_KEY,
    libraries: ['places', 'geometry'],
  });

  // Initialize session token for autocomplete
  useEffect(() => {
    if (isMapsLoaded && window.google) {
      sessionTokenRef.current = new window.google.maps.places.AutocompleteSessionToken();
    }
  }, [isMapsLoaded]);

  // Handle map load
  const onMapLoad = useCallback((map) => {
    mapRef.current = map;
    
    // Add click listener to map
    map.addListener('click', async (e) => {
      const lat = e.latLng.lat();
      const lng = e.latLng.lng();
      
      try {
        setIsLoading(true);
        const addressData = await locationService.reverseGeocode(lat, lng);
        const newLocation = { lat, lng, address: addressData.address };
        setLocation(newLocation);
        setAddress(addressData.address);
        onLocationSelect?.(newLocation);
        setError('');
      } catch (err) {
        setError('Failed to get address for selected location');
        console.error('Reverse geocoding error:', err);
      } finally {
        setIsLoading(false);
      }
    });
  }, [onLocationSelect]);

  // Handle search input change
  const handleSearchChange = async (value) => {
    setAddress(value);
    setError('');
    
    if (value.length < 2) {
      setSearchPredictions([]);
      setShowPredictions(false);
      return;
    }

    try {
      const predictions = await locationService.getPlacePredictions(value, sessionTokenRef.current);
      setSearchPredictions(predictions);
      setShowPredictions(true);
    } catch (err) {
      console.error('Search predictions error:', err);
      setSearchPredictions([]);
    }
  };

  // Handle prediction selection
  const handlePredictionSelect = async (prediction) => {
    try {
      setIsLoading(true);
      setShowPredictions(false);
      
      const placeDetails = await locationService.getPlaceDetails(prediction.placeId, sessionTokenRef.current);
      const newLocation = {
        lat: placeDetails.lat,
        lng: placeDetails.lng,
        address: placeDetails.address,
        placeId: placeDetails.placeId
      };
      
      setLocation(newLocation);
      setAddress(placeDetails.address);
      onLocationSelect?.(newLocation);
      
      // Center map on selected location
      if (mapRef.current) {
        mapRef.current.setCenter({ lat: placeDetails.lat, lng: placeDetails.lng });
        mapRef.current.setZoom(15);
      }
      
      // Create new session token
      sessionTokenRef.current = new window.google.maps.places.AutocompleteSessionToken();
      
    } catch (err) {
      setError('Failed to get location details');
      console.error('Place details error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle current location
  const handleCurrentLocation = async () => {
    try {
      setIsGettingCurrentLocation(true);
      setError('');
      
      const currentPosition = await locationService.getCurrentLocation();
      const addressData = await locationService.reverseGeocode(
        currentPosition.lat, 
        currentPosition.lng
      );
      
      const newLocation = {
        lat: currentPosition.lat,
        lng: currentPosition.lng,
        address: addressData.address,
        accuracy: currentPosition.accuracy
      };
      
      setLocation(newLocation);
      setAddress(addressData.address);
      onLocationSelect?.(newLocation);
      
      // Center map on current location
      if (mapRef.current) {
        mapRef.current.setCenter({ lat: currentPosition.lat, lng: currentPosition.lng });
        mapRef.current.setZoom(15);
      }
      
    } catch (err) {
      setError('Failed to get your current location. Please ensure location services are enabled.');
      console.error('Current location error:', err);
    } finally {
      setIsGettingCurrentLocation(false);
    }
  };

  // Handle manual address geocoding
  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    
    if (!address.trim()) {
      setError('Please enter an address');
      return;
    }

    try {
      setIsLoading(true);
      setError('');
      
      const geocodedLocation = await locationService.geocodeAddress(address);
      const newLocation = {
        lat: geocodedLocation.lat,
        lng: geocodedLocation.lng,
        address: geocodedLocation.address,
        placeId: geocodedLocation.placeId
      };
      
      setLocation(newLocation);
      onLocationSelect?.(newLocation);
      
      // Center map on geocoded location
      if (mapRef.current) {
        mapRef.current.setCenter({ lat: geocodedLocation.lat, lng: geocodedLocation.lng });
        mapRef.current.setZoom(15);
      }
      
    } catch (err) {
      setError('Address not found. Please try a different address.');
      console.error('Geocoding error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle marker drag
  const handleMarkerDragEnd = async (e) => {
    const lat = e.latLng.lat();
    const lng = e.latLng.lng();
    
    try {
      setIsLoading(true);
      const addressData = await locationService.reverseGeocode(lat, lng);
      const newLocation = { lat, lng, address: addressData.address };
      setLocation(newLocation);
      setAddress(addressData.address);
      onLocationSelect?.(newLocation);
      setError('');
    } catch (err) {
      setError('Failed to get address for selected location');
      console.error('Reverse geocoding error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Show error state if Maps API fails to load
  if (loadError || !validateGoogleMapsConfig()) {
    return (
      <div className={`border border-red-300 rounded-lg p-6 text-center ${className}`}>
        <div className="text-red-600 mb-2">
          <MapPin className="w-8 h-8 mx-auto mb-2" />
        </div>
        <h3 className="text-lg font-semibold text-red-800 mb-2">Map Loading Error</h3>
        <p className="text-red-600 text-sm">
          {loadError?.message || 'Google Maps API key is not configured. Please check your environment variables.'}
        </p>
      </div>
    );
  }

  // Show loading state
  if (!isMapsLoaded) {
    return (
      <div className={`border border-gray-300 rounded-lg p-6 text-center ${className}`} style={{ height }}>
        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-gray-600" />
        <p className="text-gray-600">Loading map...</p>
      </div>
    );
  }

  return (
    <div className={`border border-gray-300 rounded-lg overflow-hidden ${className}`}>
      {/* Search Bar */}
      {showSearch && (
        <div className="p-4 bg-white border-b border-gray-200">
          <form onSubmit={handleAddressSubmit} className="relative">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={address}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  onFocus={() => setShowPredictions(searchPredictions.length > 0)}
                  onBlur={() => setTimeout(() => setShowPredictions(false), 200)}
                  placeholder={placeholder}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                
                {/* Search Predictions Dropdown */}
                {showPredictions && searchPredictions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-10 max-h-60 overflow-y-auto">
                    {searchPredictions.map((prediction) => (
                      <button
                        key={prediction.placeId}
                        type="button"
                        onClick={() => handlePredictionSelect(prediction)}
                        className="w-full px-4 py-3 text-left hover:bg-gray-50 border-b border-gray-100 last:border-b-0"
                      >
                        <div className="font-medium text-gray-900">{prediction.mainText}</div>
                        <div className="text-sm text-gray-500">{prediction.secondaryText}</div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              
              {showCurrentLocation && (
                <button
                  type="button"
                  onClick={handleCurrentLocation}
                  disabled={isGettingCurrentLocation}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isGettingCurrentLocation ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Navigation className="w-4 h-4" />
                  )}
                  Current
                </button>
              )}
            </div>
          </form>
          
          {/* Error Message */}
          {error && (
            <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-red-600 text-sm">
              {error}
            </div>
          )}
        </div>
      )}

      {/* Map Container */}
      <div style={{ height: height || '400px' }} className="relative">
        <GoogleMap
          mapContainerStyle={{ width: '100%', height: '100%' }}
          center={location ? { lat: location.lat, lng: location.lng } : (initialLocation || { lat: 23.7808, lng: 90.4076 })}
          zoom={location ? 15 : GOOGLE_MAPS_CONFIG.DEFAULT_ZOOM}
          onLoad={onMapLoad}
          options={{
            styles: GOOGLE_MAPS_CONFIG.MAP_STYLES,
            zoomControl: true,
            mapTypeControl: false,
            streetViewControl: false,
            fullscreenControl: false,
          }}
        >
          {location && (
            <Marker
              position={{ lat: location.lat, lng: location.lng }}
              draggable={true}
              onDragEnd={handleMarkerDragEnd}
              icon={{
                path: window.google.maps.SymbolPath.CIRCLE,
                scale: 8,
                fillColor: '#3B82F6',
                fillOpacity: 1,
                strokeColor: '#ffffff',
                strokeWeight: 2,
              }}
            />
          )}
        </GoogleMap>
        
        {/* Loading Overlay */}
        {isLoading && (
          <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center">
            <div className="text-center">
              <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-blue-600" />
              <p className="text-gray-600">Getting location...</p>
            </div>
          </div>
        )}
      </div>

      {/* Selected Location Info */}
      {location && (
        <div className="p-4 bg-gray-50 border-t border-gray-200">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {location.address}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Coordinates: {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
                {location.accuracy && ` • Accuracy: ${location.accuracy.toFixed(0)}m`}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LocationPicker;
