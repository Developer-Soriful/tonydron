// Google Maps Configuration
export const GOOGLE_MAPS_CONFIG = {
  // You need to get your API key from Google Cloud Console
  // Go to: https://console.cloud.google.com/
  // 1. Create a new project or select existing one
  // 2. Enable "Maps JavaScript API" and "Geocoding API"
  // 3. Create credentials -> API Key
  // 4. Restrict the API key for security (recommended)
  API_KEY: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || 'YOUR_GOOGLE_MAPS_API_KEY_HERE',
  
  // Map default settings - will be set dynamically from API data
  DEFAULT_ZOOM: 13,
  
  // Map styling
  MAP_STYLES: [
    {
      featureType: "administrative",
      elementType: "geometry",
      stylers: [{ color: "#f5f5f5" }]
    },
    {
      featureType: "administrative.land_parcel",
      elementType: "labels.text.fill",
      stylers: [{ color: "#6b6b6b" }]
    },
    {
      featureType: "poi",
      elementType: "geometry",
      stylers: [{ color: "#eeeeee" }]
    },
    {
      featureType: "poi",
      elementType: "labels.text.fill",
      stylers: [{ color: "#757575" }]
    },
    {
      featureType: "poi.park",
      elementType: "geometry",
      stylers: [{ color: "#e5e5e5" }]
    },
    {
      featureType: "road",
      elementType: "geometry",
      stylers: [{ color: "#ffffff" }]
    },
    {
      featureType: "road.arterial",
      elementType: "labels.text.fill",
      stylers: [{ color: "#757575" }]
    },
    {
      featureType: "road.highway",
      elementType: "geometry",
      stylers: [{ color: "#dadada" }]
    },
    {
      featureType: "road.highway",
      elementType: "labels.text.fill",
      stylers: [{ color: "#616161" }]
    },
    {
      featureType: "road.local",
      elementType: "labels.text.fill",
      stylers: [{ color: "#9e9e9e" }]
    },
    {
      featureType: "transit.line",
      elementType: "geometry",
      stylers: [{ color: "#e5e5e5" }]
    },
    {
      featureType: "transit.station",
      elementType: "geometry",
      stylers: [{ color: "#eeeeee" }]
    },
    {
      featureType: "water",
      elementType: "geometry",
      stylers: [{ color: "#c9c9c9" }]
    },
    {
      featureType: "water",
      elementType: "labels.text.fill",
      stylers: [{ color: "#9e9e9e" }]
    }
  ]
};

// Environment variable validation
export const validateGoogleMapsConfig = () => {
  console.log('API Key check:', {
    configured: !!GOOGLE_MAPS_CONFIG.API_KEY,
    isPlaceholder: GOOGLE_MAPS_CONFIG.API_KEY,
    keyLength: GOOGLE_MAPS_CONFIG.API_KEY?.length || 0
  });
  
  if (!GOOGLE_MAPS_CONFIG.API_KEY || GOOGLE_MAPS_CONFIG.API_KEY === 'YOUR_GOOGLE_MAPS_API_KEY_HERE') {
    console.error(
      'Google Maps API key is not configured!\n' +
      'Please set VITE_GOOGLE_MAPS_API_KEY in your .env file\n' +
      'Get your API key from: https://console.cloud.google.com/'
    );
    return false;
  }
  return true;
};

export default GOOGLE_MAPS_CONFIG;
