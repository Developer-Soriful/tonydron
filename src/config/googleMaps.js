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
      "featureType": "all",
      "elementType": "labels.text",
      "stylers": [
        {
          "color": "#333333"
        }
      ]
    },
    {
      "featureType": "all",
      "elementType": "labels.text.stroke",
      "stylers": [
        {
          "visibility": "off"
        }
      ]
    },
    {
      "featureType": "landscape",
      "elementType": "all",
      "stylers": [
        {
          "color": "#f5f5dc"
        }
      ]
    },
    {
      "featureType": "road.highway",
      "elementType": "all",
      "stylers": [
        {
          "color": "#ffffff"
        }
      ]
    },
    {
      "featureType": "road.highway",
      "elementType": "geometry.stroke",
      "stylers": [
        {
          "color": "#cccccc"
        }
      ]
    },
    {
      "featureType": "water",
      "elementType": "all",
      "stylers": [
        {
          "color": "#4fc3f7"
        }
      ]
    },
    {
      "featureType": "poi",
      "elementType": "all",
      "stylers": [
        {
          "visibility": "off"
        }
      ]
    },
    {
      "featureType": "transit",
      "elementType": "all",
      "stylers": [
        {
          "visibility": "off"
        }
      ]
    }
  ]
};

// Environment variable validation
export const validateGoogleMapsConfig = () => {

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
