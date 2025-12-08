import { useState, useEffect } from 'react';
import { FaTimes, FaMapMarkerAlt, FaClock, FaCompass, FaUser, FaPhone, FaEnvelope } from 'react-icons/fa';
import locationService from '../../services/locationService';

const UserLocationModal = ({ isOpen, onClose, user }) => {
    const [locationDetails, setLocationDetails] = useState(null);
    const [locationHistory, setLocationHistory] = useState([]);
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('current');

    useEffect(() => {
        if (!isOpen || !user) return;

        const fetchUserData = async () => {
            setLoading(true);
            try {
                // Fetch detailed location information
                const details = await locationService.getUserLocationDetails(user.userId);
                setLocationDetails(details);

                // Fetch location history
                const history = await locationService.getUserLocationHistory(user.userId);
                setLocationHistory(history);
            } catch (error) {
                console.error('Failed to fetch user location data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchUserData();
    }, [isOpen, user]);

    if (!isOpen || !user) return null;

    const formatTime = (timestamp) => {
        return new Date(timestamp).toLocaleString();
    };

    const getStatusColor = (isOnline) => {
        return isOnline ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800';
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-200">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                            <FaUser className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                            <h2 className="text-xl font-semibold text-gray-900">
                                {user.name || `${user.firstName} ${user.lastName}`}
                            </h2>
                            <div className="flex items-center gap-2 mt-1">
                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(user.isOnline)}`}>
                                    {user.isOnline ? 'Online' : 'Offline'}
                                </span>
                                {user.lastUpdated && (
                                    <span className="text-xs text-gray-500">
                                        Last seen: {formatTime(user.lastUpdated)}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <FaTimes className="w-5 h-5 text-gray-500" />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-gray-200">
                    <button
                        onClick={() => setActiveTab('current')}
                        className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                            activeTab === 'current'
                                ? 'text-blue-600 border-b-2 border-blue-600'
                                : 'text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        Current Location
                    </button>
                    <button
                        onClick={() => setActiveTab('history')}
                        className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                            activeTab === 'history'
                                ? 'text-blue-600 border-b-2 border-blue-600'
                                : 'text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        Location History
                    </button>
                    <button
                        onClick={() => setActiveTab('details')}
                        className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                            activeTab === 'details'
                                ? 'text-blue-600 border-b-2 border-blue-600'
                                : 'text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        User Details
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 200px)' }}>
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                        </div>
                    ) : (
                        <>
                            {activeTab === 'current' && (
                                <div className="space-y-6">
                                    {/* Current Location Info */}
                                    <div className="bg-gray-50 rounded-lg p-4">
                                        <div className="flex items-center gap-2 mb-3">
                                            <FaMapMarkerAlt className="w-5 h-5 text-red-500" />
                                            <h3 className="font-semibold text-gray-900">Current Location</h3>
                                        </div>
                                        <div className="space-y-2">
                                            <div className="flex justify-between">
                                                <span className="text-sm text-gray-600">Latitude:</span>
                                                <span className="text-sm font-medium">{user.lat}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-sm text-gray-600">Longitude:</span>
                                                <span className="text-sm font-medium">{user.lng}</span>
                                            </div>
                                            {user.address && (
                                                <div className="pt-2">
                                                    <span className="text-sm text-gray-600">Address:</span>
                                                    <p className="text-sm font-medium mt-1">{user.address}</p>
                                                </div>
                                            )}
                                            {user.accuracy && (
                                                <div className="flex justify-between">
                                                    <span className="text-sm text-gray-600">Accuracy:</span>
                                                    <span className="text-sm font-medium">±{user.accuracy}m</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Mini Map Preview */}
                                    <div className="bg-gray-100 rounded-lg h-48 flex items-center justify-center">
                                        <div className="text-center">
                                            <FaMapMarkerAlt className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                                            <p className="text-sm text-gray-500">Map Preview</p>
                                            <p className="text-xs text-gray-400 mt-1">
                                                Lat: {user.lat}, Lng: {user.lng}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Location Stats */}
                                    {locationDetails && (
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="bg-blue-50 rounded-lg p-4">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <FaCompass className="w-4 h-4 text-blue-600" />
                                                    <span className="text-sm font-medium text-blue-900">Speed</span>
                                                </div>
                                                <p className="text-lg font-semibold text-blue-900">
                                                    {locationDetails.speed || 'N/A'}
                                                    {locationDetails.speed && ' km/h'}
                                                </p>
                                            </div>
                                            <div className="bg-green-50 rounded-lg p-4">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <FaClock className="w-4 h-4 text-green-600" />
                                                    <span className="text-sm font-medium text-green-900">Duration</span>
                                                </div>
                                                <p className="text-lg font-semibold text-green-900">
                                                    {locationDetails.duration || 'N/A'}
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeTab === 'history' && (
                                <div className="space-y-4">
                                    {locationHistory.length > 0 ? (
                                        locationHistory.map((location, index) => (
                                            <div key={index} className="bg-gray-50 rounded-lg p-4">
                                                <div className="flex items-start justify-between">
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <FaMapMarkerAlt className="w-4 h-4 text-gray-500" />
                                                            <span className="text-sm font-medium text-gray-900">
                                                                {location.address || `${location.lat}, ${location.lng}`}
                                                            </span>
                                                        </div>
                                                        <p className="text-xs text-gray-500">
                                                            {formatTime(location.timestamp)}
                                                        </p>
                                                        {location.duration && (
                                                            <p className="text-xs text-gray-500 mt-1">
                                                                Duration: {location.duration}
                                                            </p>
                                                        )}
                                                    </div>
                                                    {location.isCurrent && (
                                                        <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                                                            Current
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="text-center py-12">
                                            <FaClock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                                            <p className="text-gray-500">No location history available</p>
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeTab === 'details' && (
                                <div className="space-y-6">
                                    {/* User Information */}
                                    <div className="bg-gray-50 rounded-lg p-4">
                                        <h3 className="font-semibold text-gray-900 mb-4">User Information</h3>
                                        <div className="space-y-3">
                                            <div className="flex items-center gap-3">
                                                <FaUser className="w-4 h-4 text-gray-500" />
                                                <span className="text-sm text-gray-600">Name:</span>
                                                <span className="text-sm font-medium">
                                                    {user.name || `${user.firstName} ${user.lastName}`}
                                                </span>
                                            </div>
                                            {user.email && (
                                                <div className="flex items-center gap-3">
                                                    <FaEnvelope className="w-4 h-4 text-gray-500" />
                                                    <span className="text-sm text-gray-600">Email:</span>
                                                    <span className="text-sm font-medium">{user.email}</span>
                                                </div>
                                            )}
                                            {user.phone && (
                                                <div className="flex items-center gap-3">
                                                    <FaPhone className="w-4 h-4 text-gray-500" />
                                                    <span className="text-sm text-gray-600">Phone:</span>
                                                    <span className="text-sm font-medium">{user.phone}</span>
                                                </div>
                                            )}
                                            {user.role && (
                                                <div className="flex items-center gap-3">
                                                    <FaUser className="w-4 h-4 text-gray-500" />
                                                    <span className="text-sm text-gray-600">Role:</span>
                                                    <span className="text-sm font-medium">{user.role}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Device Information */}
                                    {locationDetails && locationDetails.deviceInfo && (
                                        <div className="bg-gray-50 rounded-lg p-4">
                                            <h3 className="font-semibold text-gray-900 mb-4">Device Information</h3>
                                            <div className="space-y-2">
                                                <div className="flex justify-between">
                                                    <span className="text-sm text-gray-600">Device:</span>
                                                    <span className="text-sm font-medium">
                                                        {locationDetails.deviceInfo.device || 'Unknown'}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-sm text-gray-600">Platform:</span>
                                                    <span className="text-sm font-medium">
                                                        {locationDetails.deviceInfo.platform || 'Unknown'}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-sm text-gray-600">Browser:</span>
                                                    <span className="text-sm font-medium">
                                                        {locationDetails.deviceInfo.browser || 'Unknown'}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Privacy Settings */}
                                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                                        <h3 className="font-semibold text-yellow-900 mb-2">Privacy Settings</h3>
                                        <p className="text-sm text-yellow-800">
                                            Location sharing is currently {user.isLocationSharingEnabled ? 'enabled' : 'disabled'} for this user.
                                        </p>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default UserLocationModal;
