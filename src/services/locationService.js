import api from './api';
import { GOOGLE_MAPS_CONFIG, validateGoogleMapsConfig } from '../config/googleMaps';

class LocationService {
    constructor() {
        this.liveLocations = new Map();
        this.subscribers = new Set();
        this.pollingInterval = null;
        this.wsConnection = null;
    }

    // Get current user location using browser geolocation
    async getCurrentLocation() {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject(new Error('Geolocation is not supported by this browser'));
                return;
            }

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    resolve({
                        lat: position.coords.latitude,
                        lng: position.coords.longitude,
                        accuracy: position.coords.accuracy,
                        timestamp: position.timestamp
                    });
                },
                (error) => {
                    reject(new Error(`Geolocation error: ${error.message}`));
                },
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 300000 // 5 minutes
                }
            );
        });
    }

    // Geocoding: Convert address to coordinates
    async geocodeAddress(address) {
        if (!validateGoogleMapsConfig()) {
            throw new Error('Google Maps API key is not configured');
        }

        try {
            const response = await fetch(
                `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${GOOGLE_MAPS_CONFIG.API_KEY}`
            );
            
            const data = await response.json();
            
            if (data.status !== 'OK' || !data.results || data.results.length === 0) {
                throw new Error(`Geocoding failed: ${data.status} - ${data.error_message || 'No results found'}`);
            }

            const result = data.results[0];
            return {
                address: result.formatted_address,
                lat: result.geometry.location.lat,
                lng: result.geometry.location.lng,
                placeId: result.place_id,
                addressComponents: result.address_components,
                types: result.types
            };
        } catch (error) {
            console.error('Geocoding error:', error);
            throw error;
        }
    }

    // Reverse Geocoding: Convert coordinates to address
    async reverseGeocode(lat, lng) {
        if (!validateGoogleMapsConfig()) {
            throw new Error('Google Maps API key is not configured');
        }

        try {
            const response = await fetch(
                `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${GOOGLE_MAPS_CONFIG.API_KEY}`
            );
            
            const data = await response.json();
            
            if (data.status !== 'OK' || !data.results || data.results.length === 0) {
                throw new Error(`Reverse geocoding failed: ${data.status} - ${data.error_message || 'No results found'}`);
            }

            const result = data.results[0];
            return {
                address: result.formatted_address,
                placeId: result.place_id,
                addressComponents: result.address_components,
                types: result.types
            };
        } catch (error) {
            console.error('Reverse geocoding error:', error);
            throw error;
        }
    }

    // Get place predictions for autocomplete
    async getPlacePredictions(input, sessionToken) {
        if (!validateGoogleMapsConfig()) {
            throw new Error('Google Maps API key is not configured');
        }

        try {
            const url = new URL('https://maps.googleapis.com/maps/api/place/autocomplete/json');
            url.searchParams.append('input', input);
            url.searchParams.append('key', GOOGLE_MAPS_CONFIG.API_KEY);
            url.searchParams.append('types', 'address');
            
            if (sessionToken) {
                url.searchParams.append('sessiontoken', sessionToken);
            }

            const response = await fetch(url);
            const data = await response.json();
            
            if (data.status !== 'OK') {
                throw new Error(`Place predictions failed: ${data.status} - ${data.error_message || 'No results found'}`);
            }

            return data.predictions.map(prediction => ({
                placeId: prediction.place_id,
                description: prediction.description,
                mainText: prediction.structured_formatting?.main_text,
                secondaryText: prediction.structured_formatting?.secondary_text,
                terms: prediction.terms
            }));
        } catch (error) {
            console.error('Place predictions error:', error);
            throw error;
        }
    }

    // Get place details by place ID
    async getPlaceDetails(placeId, sessionToken) {
        if (!validateGoogleMapsConfig()) {
            throw new Error('Google Maps API key is not configured');
        }

        try {
            const url = new URL('https://maps.googleapis.com/maps/api/place/details/json');
            url.searchParams.append('place_id', placeId);
            url.searchParams.append('key', GOOGLE_MAPS_CONFIG.API_KEY);
            url.searchParams.append('fields', 'formatted_address,geometry,name,place_id,address_components');
            
            if (sessionToken) {
                url.searchParams.append('sessiontoken', sessionToken);
            }

            const response = await fetch(url);
            const data = await response.json();
            
            if (data.status !== 'OK') {
                throw new Error(`Place details failed: ${data.status} - ${data.error_message || 'No results found'}`);
            }

            const result = data.result;
            return {
                address: result.formatted_address,
                name: result.name,
                placeId: result.place_id,
                lat: result.geometry.location.lat,
                lng: result.geometry.location.lng,
                addressComponents: result.address_components
            };
        } catch (error) {
            console.error('Place details error:', error);
            throw error;
        }
    }

    // Calculate distance between two points (in meters)
    calculateDistance(lat1, lng1, lat2, lng2) {
        const R = 6371e3; // Earth's radius in meters
        const φ1 = lat1 * Math.PI / 180;
        const φ2 = lat2 * Math.PI / 180;
        const Δφ = (lat2 - lat1) * Math.PI / 180;
        const Δλ = (lng2 - lng1) * Math.PI / 180;

        const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
                  Math.cos(φ1) * Math.cos(φ2) *
                  Math.sin(Δλ/2) * Math.sin(Δλ/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

        return R * c; // Distance in meters
    }

    // Format distance for display
    formatDistance(meters) {
        if (meters < 1000) {
            return `${Math.round(meters)}m`;
        } else {
            return `${(meters / 1000).toFixed(1)}km`;
        }
    }

    // Subscribe to location updates
    subscribe(callback) {
        this.subscribers.add(callback);
        return () => this.subscribers.delete(callback);
    }

    // Notify all subscribers
    notifySubscribers() {
        const locations = Array.from(this.liveLocations.values());
        this.subscribers.forEach(callback => callback(locations));
    }

    // Start live location tracking
    startLiveTracking() {
        // For now, use polling. Can be upgraded to WebSocket later
        if (this.pollingInterval) return;

        this.pollingInterval = setInterval(async () => {
            try {
                const response = await api.get('/location-monitoring/users');
                const users = response.users || [];
                
                // Transform API data to internal format
                const locations = users.map(user => ({
                    userId: user.id,
                    name: user.name,
                    firstName: user.name?.split(' ')[0] || user.name,
                    lastName: user.name?.split(' ')[1] || '',
                    role: user.role,
                    lat: user.location?.lat,
                    lng: user.location?.lng,
                    address: user.location?.address,
                    lastUpdated: user.location?.timestamp,
                    isOnline: user.status === 'Active',
                    timeAgo: user.timeAgo,
                    status: user.status,
                    isLive: true
                }));
                
                // Update live locations
                locations.forEach(location => {
                    this.liveLocations.set(location.userId, location);
                });

                this.notifySubscribers();
            } catch (error) {
                console.error('Failed to fetch live locations:', error);
            }
        }, 5000); // Update every 5 seconds

        // Initial fetch
        this.fetchLiveLocations();
    }

    // Stop live location tracking
    stopLiveTracking() {
        if (this.pollingInterval) {
            clearInterval(this.pollingInterval);
            this.pollingInterval = null;
        }
        
        if (this.wsConnection) {
            this.wsConnection.close();
            this.wsConnection = null;
        }
    }

    // Fetch live locations once
    async fetchLiveLocations() {
        try {
            const response = await api.get('/location-monitoring/users');
            const users = response.users || [];
            
            // Transform API data to internal format
            const locations = users.map(user => ({
                userId: user.id,
                name: user.name,
                firstName: user.name?.split(' ')[0] || user.name,
                lastName: user.name?.split(' ')[1] || '',
                role: user.role,
                lat: user.location?.lat,
                lng: user.location?.lng,
                address: user.location?.address,
                lastUpdated: user.location?.timestamp,
                isOnline: user.status === 'Active',
                timeAgo: user.timeAgo,
                status: user.status,
                isLive: true
            }));
            
            // Update live locations
            locations.forEach(location => {
                this.liveLocations.set(location.userId, location);
            });

            this.notifySubscribers();
            return locations;
        } catch (error) {
            console.error('Failed to fetch live locations:', error);
            return [];
        }
    }

    // Get specific user location details
    async getUserLocationDetails(userId) {
        try {
            const response = await api.get(`/location-monitoring/users/${userId}`);
            const user = response.user;
            
            if (!user) return null;
            
            // Transform API data to internal format
            return {
                userId: user.id,
                name: user.name,
                firstName: user.name?.split(' ')[0] || user.name,
                lastName: user.name?.split(' ')[1] || '',
                role: user.role,
                lat: user.location?.lat,
                lng: user.location?.lng,
                address: user.location?.address,
                lastUpdated: user.location?.timestamp,
                isOnline: user.status === 'Active',
                timeAgo: user.timeAgo,
                status: user.status,
                speed: user.speed,
                duration: user.duration,
                accuracy: user.location?.accuracy,
                deviceInfo: user.deviceInfo,
                isLocationSharingEnabled: user.isLocationSharingEnabled !== false
            };
        } catch (error) {
            console.error('Failed to fetch user location details:', error);
            return null;
        }
    }

    // Get user location history
    async getUserLocationHistory(userId, timeRange = '24h') {
        try {
            const response = await api.get(`/location-monitoring/users/${userId}/history?range=${timeRange}`);
            const history = response.history || [];
            
            // Transform history data
            return history.map(item => ({
                lat: item.lat,
                lng: item.lng,
                address: item.address,
                timestamp: item.timestamp,
                duration: item.duration,
                isCurrent: item.isCurrent || false
            }));
        } catch (error) {
            console.error('Failed to fetch user location history:', error);
            return [];
        }
    }

    // Get current live locations
    getLiveLocations() {
        return Array.from(this.liveLocations.values());
    }

    // Update user location (for testing or manual updates)
    updateUserLocation(userId, location) {
        this.liveLocations.set(userId, {
            ...location,
            userId,
            lastUpdated: new Date(),
            isLive: true
        });
        this.notifySubscribers();
    }

    // Initialize WebSocket connection (for future implementation)
    initWebSocket() {
        try {
            const wsUrl = 'ws://localhost:3001/locations'; // Replace with your WebSocket URL
            this.wsConnection = new WebSocket(wsUrl);

            this.wsConnection.onmessage = (event) => {
                const data = JSON.parse(event.data);
                if (data.type === 'location_update') {
                    this.updateUserLocation(data.userId, data.location);
                }
            };

            this.wsConnection.onclose = () => {
                console.log('WebSocket connection closed, falling back to polling');
                this.startLiveTracking(); // Fallback to polling
            };
        } catch (error) {
            console.error('WebSocket connection failed, using polling:', error);
            this.startLiveTracking();
        }
    }
}

// Create singleton instance
const locationService = new LocationService();

export default locationService;
