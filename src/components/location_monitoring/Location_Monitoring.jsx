import Dropdown from '../ui/Dropdown';
import Card from '../ui/Card';
import SummaryCardItem from '../ui/SummaryCardItem';
import LocationListItem from '../ui/LocationListItem';
import LocationMap from '../ui/LocationMap';
import UserLocationModal from '../ui/UserLocationModal';
import { LuUsers } from 'react-icons/lu';
import { BiQuestionMark } from 'react-icons/bi';
import { GoShieldCheck } from 'react-icons/go';
import { FaHandshake } from 'react-icons/fa6';
import { useEffect, useState } from 'react';
import api from '../../services/api';
import locationService from '../../services/locationService';

const Location_Monitoring = () => {
    // this is for location monitoring state 
    const [summaryData, setSummaryData] = useState([]);
    // this is for recent location state 
    const [recentLocationData, setRecentLocationData] = useState([]);
    // Live location states
    const [liveLocations, setLiveLocations] = useState([]);
    const [isLiveTrackingEnabled, setIsLiveTrackingEnabled] = useState(true);
    const [selectedUser, setSelectedUser] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const summaryIcons = [
        { Icon: LuUsers, text: 'Online Users', iconBgColor: 'bg-[#fcecec]', iconColor: 'text-[#D93A3A]' },
        { Icon: BiQuestionMark, text: 'Help Seeker', iconBgColor: 'bg-[#fff9da]', iconColor: 'text-[#CA8B06]' },
        { Icon: GoShieldCheck, text: 'Help giver', iconBgColor: 'bg-[#DBEAFE]', iconColor: 'text-[#2563EB]' },
        { Icon: FaHandshake, text: 'Both', iconBgColor: 'bg-[#e6f5f1]', iconColor: 'text-[#0DB17B]' },
    ];

    const recentLocations = [
        { Icon: LuUsers, iconBgColor: 'bg-[#FEF9C3]', iconColor: 'text-[#CA8A04]' },
        { Icon: GoShieldCheck, iconBgColor: 'bg-[#DBEAFE]', iconColor: 'text-[#2563EB]' },
        { Icon: LuUsers, iconBgColor: 'bg-[#FEF9C3]', iconColor: 'text-[#CA8A04]' },
        { Icon: GoShieldCheck, iconBgColor: 'bg-[#DBEAFE]', iconColor: 'text-[#2563EB]' },
    ];

    const filterOptions = [{ value: 'All', label: 'All' }];


    // this is for location summary api calling place 
    useEffect(() => {
        const SummaryData = async () => {
            try {
                const res = await api.get('/location-monitoring/summary');
                // console.log('API Response:', res); // Debug log
                setSummaryData(res);
            } catch (error) {
                console.error('Error fetching summary data:', error);
            }
        }
        SummaryData();
    }, []);
    const summarySentData = Object.values(summaryData);
    const finalSummaryData = summarySentData.map((item, index) => ({
        value: item,
        text: summaryIcons[index].text,
        Icon: summaryIcons[index].Icon,
        iconBgColor: summaryIcons[index].iconBgColor,
        iconColor: summaryIcons[index].iconColor,
    }));
    // console.log('finalSummaryData:', finalSummaryData);

    // this is for recent location 
    useEffect(() => {
        const recentData = async () => {
            const res = await api.get('/location-monitoring/recent')
            setRecentLocationData(res.recentLocations);
        }
        recentData();
    }, [])

    // Subscribe to live location updates
    useEffect(() => {
        if (!isLiveTrackingEnabled) return;

        const unsubscribe = locationService.subscribe((locations) => {
            setLiveLocations(locations);
        });

        locationService.startLiveTracking();

        return () => {
            unsubscribe();
            locationService.stopLiveTracking();
        };
    }, [isLiveTrackingEnabled]);

    // Handle user click from map or list
    const handleUserClick = (user) => {
        setSelectedUser(user);
        setIsModalOpen(true);
    };

    // Toggle live tracking
    const toggleLiveTracking = () => {
        setIsLiveTrackingEnabled(!isLiveTrackingEnabled);
    };
    const ReccentData = recentLocationData.map((item, index) => ({
        value: item,
        Icon: recentLocations[index].Icon,
        iconBgColor: recentLocations[index].iconBgColor,
        iconColor: recentLocations[index].iconColor,
    }))
    console.log('ReccentData:', ReccentData);
    return (
        <div className="min-h-screen">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-[20px] font-bold text-[#1F2937]">Location Management</h1>
                <div className="flex space-x-4">
                    {/* Live Tracking Toggle */}
                    <div className="flex items-center space-x-2">
                        <button
                            onClick={toggleLiveTracking}
                            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                                isLiveTrackingEnabled
                                    ? 'bg-green-100 text-green-700 border border-green-300'
                                    : 'bg-gray-100 text-gray-700 border border-gray-300'
                            }`}
                        >
                            <div className="flex items-center gap-2">
                                <div className={`w-2 h-2 rounded-full ${isLiveTrackingEnabled ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
                                {isLiveTrackingEnabled ? 'Live Tracking On' : 'Live Tracking Off'}
                            </div>
                        </button>
                    </div>
                    <Dropdown label="Role" options={filterOptions} selectedValue="All" />
                    <Dropdown label="Range" options={filterOptions} selectedValue="All" />
                </div>
            </div>

            {/* Main Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Map Column */}
                <div className="md:col-span-2">
                    <Card className="p-0 h-full">
                        <LocationMap
                            enableLiveTracking={isLiveTrackingEnabled}
                            onUserClick={handleUserClick}
                        />
                    </Card>
                </div>

                {/* Summary & Recent Column */}
                <div className="flex flex-col gap-6">
                    <Card title="Summary">
                        {finalSummaryData.map((item, index) => (
                            <SummaryCardItem key={index} {...item} />
                        ))}
                    </Card>

                    <Card title="Recent Locations">
                        <div className="flex flex-col gap-3">
                            {/* Show live locations if tracking is enabled */}
                            {isLiveTrackingEnabled && liveLocations.length > 0 ? (
                                liveLocations.slice(0, 5).map((user, index) => {
                                    const iconConfig = recentLocations[index % recentLocations.length];
                                    return (
                                        <div 
                                            key={user.userId} 
                                            className="cursor-pointer hover:bg-gray-50 rounded-lg p-2 transition-colors"
                                            onClick={() => handleUserClick(user)}
                                        >
                                            <LocationListItem 
                                                item={{
                                                    ...user,
                                                    name: user.name,
                                                    timeAgo: user.timeAgo,
                                                    status: user.status,
                                                    Icon: iconConfig.Icon,
                                                    iconBgColor: iconConfig.iconBgColor,
                                                    iconColor: iconConfig.iconColor
                                                }} 
                                            />
                                        </div>
                                    );
                                })
                            ) : (
                                /* Fallback to recent location data */
                                recentLocationData.map((item, index) => {
                                    const iconConfig = recentLocations[index % recentLocations.length];
                                    return (
                                        <div 
                                            key={index} 
                                            className="cursor-pointer hover:bg-gray-50 rounded-lg p-2 transition-colors"
                                            onClick={() => handleUserClick(item)}
                                        >
                                            <LocationListItem 
                                                key={index} 
                                                item={{
                                                    ...item,
                                                    Icon: iconConfig.Icon,
                                                    iconBgColor: iconConfig.iconBgColor,
                                                    iconColor: iconConfig.iconColor
                                                }} 
                                            />
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </Card>
                </div>
            </div>

            {/* User Location Details Modal */}
            <UserLocationModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                user={selectedUser}
            />
        </div>
    );
};

export default Location_Monitoring;
