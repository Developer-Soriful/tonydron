import React, { useState } from 'react';
import LocationPicker from '../components/ui/LocationPicker';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';

const LocationDemo = () => {
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [locations, setLocations] = useState([]);

  const handleLocationSelect = (location) => {
    setSelectedLocation(location);
    setLocations(prev => [...prev, { ...location, id: Date.now(), timestamp: new Date() }]);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Google Maps Location Picker Demo</h1>
          <p className="text-gray-600">Click on the map, search for an address, or use your current location</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Location Picker */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Select Location</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <LocationPicker
                  onLocationSelect={handleLocationSelect}
                  height="500px"
                  placeholder="Search for any address or place..."
                />
              </CardContent>
            </Card>
          </div>

          {/* Location Details & History */}
          <div className="space-y-6">
            {/* Current Selection */}
            {selectedLocation && (
              <Card>
                <CardHeader>
                  <CardTitle>Current Selection</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                      <p className="text-gray-900">{selectedLocation.address}</p>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Latitude</label>
                        <p className="text-gray-900 font-mono">{selectedLocation.lat.toFixed(6)}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Longitude</label>
                        <p className="text-gray-900 font-mono">{selectedLocation.lng.toFixed(6)}</p>
                      </div>
                    </div>
                    
                    {selectedLocation.accuracy && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Accuracy</label>
                        <p className="text-gray-900">{selectedLocation.accuracy.toFixed(0)} meters</p>
                      </div>
                    )}
                    
                    {selectedLocation.placeId && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Place ID</label>
                        <p className="text-gray-900 font-mono text-sm">{selectedLocation.placeId}</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Location History */}
            {locations.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Location History ({locations.length})</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 max-h-64 overflow-y-auto">
                    {locations.map((loc) => (
                      <div key={loc.id} className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm font-medium text-gray-900 truncate">{loc.address}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {loc.lat.toFixed(4)}, {loc.lng.toFixed(4)}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          {loc.timestamp.toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Usage Instructions */}
            <Card>
              <CardHeader>
                <CardTitle>How to Use</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-start">
                    <span className="text-blue-600 mr-2">•</span>
                    Click anywhere on the map to select a location
                  </li>
                  <li className="flex items-start">
                    <span className="text-blue-600 mr-2">•</span>
                    Search for addresses, places, or landmarks
                  </li>
                  <li className="flex items-start">
                    <span className="text-blue-600 mr-2">•</span>
                    Use the "Current" button to get your current location
                  </li>
                  <li className="flex items-start">
                    <span className="text-blue-600 mr-2">•</span>
                    Drag the marker to fine-tune the location
                  </li>
                  <li className="flex items-start">
                    <span className="text-blue-600 mr-2">•</span>
                    Selected locations are saved in the history
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LocationDemo;
