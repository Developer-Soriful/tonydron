// LocationMap.jsx
import { useState, useEffect, useCallback, useRef } from 'react';
import locationService from '../../services/locationService';
import { GOOGLE_MAPS_CONFIG, validateGoogleMapsConfig } from '../../config/googleMaps';

// Map container style
const containerStyle = {
    width: '100%',
    height: '628px',
};

// Default zoom level
const DEFAULT_ZOOM = 15;

// Custom marker styles
const createCustomMarkerIcon = (isOnline) => {
    return {
        path: window.google?.maps?.SymbolPath?.CIRCLE,
        scale: 8,
        fillColor: isOnline ? '#10B981' : '#EF4444',
        fillOpacity: 1,
        strokeColor: '#ffffff',
        strokeWeight: 3,
        anchor: new window.google.maps.Point(0, 0)
    };
};

const LocationMap = ({
    locations = [],
    center = null, // Will be calculated from locations if not provided
    zoom = DEFAULT_ZOOM,
    enableLiveTracking = false,
    onUserClick = null
}) => {
    const mapRef = useRef(null);
    const mapInstanceRef = useRef(null);
    const markersRef = useRef(new Map());
    const infoWindowRef = useRef(null);
    const [liveLocations, setLiveLocations] = useState([]);
    const [isLive, setIsLive] = useState(false);
    const [isMapLoaded, setIsMapLoaded] = useState(false);

    // Calculate dynamic center from locations
    const calculateCenter = useCallback((locationsData) => {
        if (!locationsData || locationsData.length === 0) {
            return { lat: 23.7808, lng: 90.4076 }; // Default to Bangladesh
        }

        if (locationsData.length === 1) {
            return { lat: locationsData[0].lat, lng: locationsData[0].lng };
        }

        // Calculate center of multiple locations
        const bounds = new window.google.maps.LatLngBounds();
        locationsData.forEach(location => {
            bounds.extend({ lat: location.lat, lng: location.lng });
        });
        return bounds.getCenter().toJSON();
    }, []);

    // Load Google Maps API
    useEffect(() => {
        const loadGoogleMaps = () => {
            if (window.google && window.google.maps) {
                setIsMapLoaded(true);
                return;
            }

            if (!validateGoogleMapsConfig()) {
                console.error('Google Maps API key is not configured');
                console.log('Current API key:', GOOGLE_MAPS_CONFIG.API_KEY);
                return;
            }

            const script = document.createElement('script');
            script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_CONFIG.API_KEY}&callback=initGoogleMaps`;
            script.async = true;
            script.defer = true;

            // Add error handling for script loading
            script.onerror = (error) => {
                console.error('Failed to load Google Maps script:', error);
                console.log('Script URL:', script.src);
            };

            script.onload = () => {
                console.log('Google Maps script loaded successfully');
            };

            window.initGoogleMaps = () => {
                console.log('initGoogleMaps callback called');
                setIsMapLoaded(true);
            };

            console.log('Loading Google Maps script:', script.src);
            document.head.appendChild(script);
        };

        loadGoogleMaps();
    }, []);

    // Initialize map
    useEffect(() => {
        if (!isMapLoaded || !mapRef.current || mapInstanceRef.current) return;

        const allLocations = enableLiveTracking ? liveLocations : locations;
        const mapCenter = center || calculateCenter(allLocations);

        mapInstanceRef.current = new window.google.maps.Map(mapRef.current, {
            center: mapCenter,
            zoom: zoom,
            zoomControl: true,
            scrollwheel: true,
            mapTypeControl: true,
            streetViewControl: true,
            fullscreenControl: true,
            mapTypeId: window.google.maps.MapTypeId.ROADMAP
        });

        // Initialize InfoWindow
        infoWindowRef.current = new window.google.maps.InfoWindow({
            content: '',
            maxWidth: 300
        });

    }, [isMapLoaded, center, zoom, enableLiveTracking, liveLocations, locations, calculateCenter]);

    // Subscribe to live location updates
    useEffect(() => {
        if (!enableLiveTracking) return;

        const unsubscribe = locationService.subscribe((locations) => {
            setLiveLocations(locations);
        });

        locationService.startLiveTracking();
        setIsLive(true);

        return () => {
            unsubscribe();
            locationService.stopLiveTracking();
        };
    }, [enableLiveTracking]);

    // Update markers when locations change
    useEffect(() => {
        if (!mapInstanceRef.current) return;

        const allLocations = enableLiveTracking ? liveLocations : locations;

        // Clear existing markers
        markersRef.current.forEach(marker => marker.setMap(null));
        markersRef.current.clear();

        // Add new markers
        allLocations.forEach(location => {
            const isLiveUser = enableLiveTracking && location.userId;
            const position = { lat: location.lat, lng: location.lng };

            const marker = new window.google.maps.Marker({
                position: position,
                map: mapInstanceRef.current,
                title: location.name || `${location.firstName} ${location.lastName}`,
                icon: isLiveUser ? createCustomMarkerIcon(location.isOnline) : undefined,
                animation: isLiveUser && location.isOnline ? window.google.maps.Animation.DROP : null
            });

            // Add click listener
            marker.addListener('click', () => {
                if (onUserClick) {
                    onUserClick(location);
                } else {
                    showInfoWindow(location, marker);
                }
            });

            markersRef.current.set(location.id || location.userId, marker);
        });

        // Auto-fit bounds if there are multiple locations
        if (allLocations.length > 1) {
            const bounds = new window.google.maps.LatLngBounds();
            allLocations.forEach(location => {
                bounds.extend({ lat: location.lat, lng: location.lng });
            });
            mapInstanceRef.current.fitBounds(bounds);
        } else if (allLocations.length === 1) {
            // Center on single location with proper zoom
            const singleLocation = allLocations[0];
            // Add small delay to ensure map is ready
            setTimeout(() => {
                if (mapInstanceRef.current) {
                    mapInstanceRef.current.setCenter({ lat: singleLocation.lat, lng: singleLocation.lng });
                    mapInstanceRef.current.setZoom(15); // Set appropriate zoom level
                }
            }, 200);
        }

    }, [liveLocations, locations, enableLiveTracking, onUserClick]);

    // Show info window for a location
    const showInfoWindow = (location, marker) => {
        // Handle different status properties
        const isOnline = location.isOnline ||
            location.status === 'Active' ||
            location.activeStatus === 'Online' ||
            location.accountStatus === 'Active';

        const content = `
            <div class="p-3 min-w-[200px]">
                <h3 class="font-semibold text-sm mb-1">
                    ${location.name || `${location.firstName} ${location.lastName}` || 'Unknown User'}
                </h3>
                <p class="text-xs text-gray-600 mb-1">
                    Status: <span class="font-medium ${isOnline ? 'text-green-600' : 'text-red-600'}">
                        ${isOnline ? 'Online' : 'Offline'}
                    </span>
                </p>
                ${location.lastUpdated ? `
                    <p class="text-xs text-gray-500">
                        Last seen: ${new Date(location.lastUpdated).toLocaleTimeString()}
                    </p>
                ` : ''}
                ${location.address ? `
                    <p class="text-xs text-gray-600 mt-1">${location.address}</p>
                ` : ''}
            </div>
        `;

        infoWindowRef.current.setContent(content);
        infoWindowRef.current.open(mapInstanceRef.current, marker);
    };

    // Center map on all live locations
    const centerOnAllLocations = useCallback(() => {
        if (!mapInstanceRef.current || liveLocations.length === 0) return;

        const bounds = new window.google.maps.LatLngBounds();
        liveLocations.forEach(location => {
            bounds.extend({ lat: location.lat, lng: location.lng });
        });
        mapInstanceRef.current.fitBounds(bounds);
    }, [liveLocations]);

    if (!isMapLoaded) {
        return (
            <div className="flex items-center justify-center h-full bg-gray-100">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                    <p className="text-sm text-gray-600">Loading Map...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="relative w-full h-full rounded-lg overflow-hidden">
            {/* Live Indicator */}
            {enableLiveTracking && (
                <div className="absolute top-4 left-4 z-[1000] bg-white px-3 py-1.5 rounded-md shadow-lg border border-gray-200">
                    <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${isLive ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
                        <span className="text-xs font-medium text-gray-700">
                            {isLive ? 'Live Tracking' : 'Offline'}
                        </span>
                    </div>
                </div>
            )}

            {/* Map Container */}
            <div ref={mapRef} style={containerStyle}></div>

            {/* Control Buttons */}
            <div className="absolute bottom-4 right-4 flex flex-col gap-2 z-[1000]">
                <button
                    onClick={centerOnAllLocations}
                    className="bg-white text-gray-700 px-3 py-1.5 rounded-md shadow-lg text-xs font-medium hover:bg-gray-50 border border-gray-200 transition-colors"
                >
                    Fit All
                </button>
                <button
                    onClick={() => {
                        if (mapInstanceRef.current) {
                            const allLocations = enableLiveTracking ? liveLocations : locations;
                            const resetCenter = center || calculateCenter(allLocations);
                            mapInstanceRef.current.setCenter(resetCenter);
                            mapInstanceRef.current.setZoom(zoom);
                        }
                    }}
                    className="bg-white text-gray-700 px-3 py-1.5 rounded-md shadow-lg text-xs font-medium hover:bg-gray-50 border border-gray-200 transition-colors"
                >
                    Reset View
                </button>
            </div>
        </div>
    );
};

export default LocationMap;
