import { LuSearch } from "react-icons/lu"
import { useNavigate } from "react-router"
import { useState, useEffect } from "react"
import { useAuth } from "../../context/AuthProvider"

const NavBar = () => {
    const navigate = useNavigate()
    const [showNotifications, setShowNotifications] = useState(false)
    const [notifications, setNotifications] = useState([
        {
            id: 1,
            title: "New help request received",
            message: "John Doe needs assistance with room cleaning",
            type: "help_request",
            isRead: false,
            createdAt: new Date(Date.now() - 2 * 60000)
        },
        {
            id: 2,
            title: "Task completed",
            message: "Room 201 has been successfully cleaned",
            type: "task_completed",
            isRead: false,
            createdAt: new Date(Date.now() - 15 * 60000)
        },
        {
            id: 3,
            title: "Maintenance reminder",
            message: "Scheduled maintenance for Floor 2 tomorrow",
            type: "maintenance",
            isRead: true,
            createdAt: new Date(Date.now() - 60 * 60000)
        },
        {
            id: 4,
            title: "New staff member joined",
            message: "Sarah Smith has joined the cleaning team",
            type: "new_staff",
            isRead: true,
            createdAt: new Date(Date.now() - 120 * 60000)
        }
    ])
    const [unreadCount, setUnreadCount] = useState(2)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState(null)

    const handleNavigate = () => navigate('/account')
    const toggleNotifications = () => setShowNotifications(!showNotifications)

    // this is for user 
    const {user} = useAuth()

    // Mock API calls (replace with real API when needed)
    const fetchNotifications = async () => {
        setIsLoading(true)
        setError(null)
        // Simulate API call delay
        setTimeout(() => {
            setIsLoading(false)
        }, 500)
    }

    const fetchUnreadCount = () => {
        const count = notifications.filter(n => !n.isRead).length
        setUnreadCount(count)
    }

    // Notification actions
    const handleMarkAsRead = (id) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n))
        fetchUnreadCount()
    }

    const handleMarkAllAsRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })))
        setUnreadCount(0)
    }

    const handleDeleteNotification = (id) => {
        setNotifications(prev => prev.filter(n => n.id !== id))
        fetchUnreadCount()
    }

    // Update unread count when notifications change
    useEffect(() => {
        fetchUnreadCount()
    }, [notifications])

    // Utility functions
    const getNotificationIcon = (type) => {
        const icons = {
            help_request: '<path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6z"/>',
            task_completed: '<path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>',
            maintenance: '<path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>',
            new_staff: '<path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z"/>'
        }
        return <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" dangerouslySetInnerHTML={{ __html: icons[type] || icons.help_request }} />
    }

    const getNotificationColor = (type) => {
        const colors = {
            help_request: 'bg-blue-100 text-blue-600',
            task_completed: 'bg-green-100 text-green-600',
            maintenance: 'bg-yellow-100 text-yellow-600',
            new_staff: 'bg-purple-100 text-purple-600'
        }
        return colors[type] || 'bg-gray-100 text-gray-600'
    }

    const formatTimeAgo = (timestamp) => {
        const diff = Math.floor((new Date() - new Date(timestamp)) / 60000)
        if (diff < 1) return 'Just now'
        if (diff < 60) return `${diff} minute${diff > 1 ? 's' : ''} ago`
        if (diff < 1440) return `${Math.floor(diff / 60)} hour${Math.floor(diff / 60) > 1 ? 's' : ''} ago`
        return `${Math.floor(diff / 1440)} day${Math.floor(diff / 1440) > 1 ? 's' : ''} ago`
    }

    return (
        <div className="header_layout flex justify-between items-center">
            {/* this is header left */}
            <p className="text-[17px] text-[#333C4A]">Welcome to Safe Rader</p>
            {/* this is header right bar*/}
            <div className="flex justify-center items-center gap-4">
                {/* this is search bar */}
                {/* <div className="relative ">
                    <LuSearch className="absolute top-[13px] left-4" />
                    <input className="focus:outline-none header_search_bar" type="text" placeholder="Search..." />
                </div> */}
                {/* this is for notification */}
                <div className="flex justify-center items-center  gap-4 pr-4">
                    <div onClick={toggleNotifications} className="cursor-pointer hover:bg-amber-50 rounded-full h-[42px] w-[42px] flex justify-center items-center relative">
                        {/* this is notification aleart */}
                        {unreadCount > 0 && (
                            <span className="absolute top-2 right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-semibold">
                                {unreadCount > 99 ? '99+' : unreadCount}
                            </span>
                        )}
                        <svg xmlns="http://www.w3.org/2000/svg" width="21" height="20" viewBox="0 0 21 20" fill="none">
                            <path d="M9.41602 17.5C9.5623 17.7533 9.7727 17.9637 10.0261 18.11C10.2794 18.2563 10.5668 18.3333 10.8593 18.3333C11.1519 18.3333 11.4393 18.2563 11.6926 18.11C11.946 17.9637 12.1564 17.7533 12.3027 17.5" stroke="#6B7280" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                            <path d="M3.57771 12.772C3.46885 12.8913 3.397 13.0397 3.37092 13.1991C3.34484 13.3585 3.36564 13.522 3.4308 13.6698C3.49595 13.8176 3.60266 13.9433 3.73792 14.0316C3.87319 14.1198 4.03119 14.1669 4.19271 14.167H17.526C17.6875 14.167 17.8456 14.1202 17.9809 14.0321C18.1163 13.944 18.2231 13.8184 18.2884 13.6708C18.3538 13.5231 18.3748 13.3596 18.3489 13.2001C18.323 13.0407 18.2514 12.8923 18.1427 12.7728C17.0344 11.6303 15.8594 10.4162 15.8594 6.66699C15.8594 5.34091 15.3326 4.06914 14.3949 3.13146C13.4572 2.19378 12.1855 1.66699 10.8594 1.66699C9.53329 1.66699 8.26152 2.19378 7.32384 3.13146C6.38616 4.06914 5.85938 5.34091 5.85938 6.66699C5.85938 10.4162 4.68354 11.6303 3.57771 12.772Z" stroke="#6B7280" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                        </svg>
                    </div>
                    <div onClick={handleNavigate} className="flex justify-center items-center gap-2 cursor-pointer">
                        <div className="bg-[#FFD100] p-[7px] rounded-full  cursor-pointer">
                            <svg xmlns="http://www.w3.org/2000/svg" width="19" height="18" viewBox="0 0 19 18" fill="none">
                                <path d="M15.1094 15.75V14.25C15.1094 13.4544 14.7933 12.6913 14.2307 12.1287C13.6681 11.5661 12.905 11.25 12.1094 11.25H7.60938C6.81373 11.25 6.05066 11.5661 5.48805 12.1287C4.92545 12.6913 4.60938 13.4544 4.60938 14.25V15.75" stroke="#333C4A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                                <path d="M9.85938 8.25C11.5162 8.25 12.8594 6.90685 12.8594 5.25C12.8594 3.59315 11.5162 2.25 9.85938 2.25C8.20252 2.25 6.85938 3.59315 6.85938 5.25C6.85938 6.90685 8.20252 8.25 9.85938 8.25Z" stroke="#333C4A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                            </svg>
                        </div>
                        <p>{user.name}</p>
                    </div>
                </div>
            </div>

            {/* Notification Modal */}
            {showNotifications && (
                <div className="fixed inset-0 backdrop-blur-lg bg-opacity-50 z-50 flex justify-end">
                    <div className="bg-white w-96 h-full shadow-xl overflow-y-auto">
                        <div className="p-6 border-b border-gray-200">
                            <div className="flex justify-between items-center">
                                <h2 className="text-xl font-semibold text-gray-800">Notifications</h2>
                                <button
                                    onClick={toggleNotifications}
                                    className="text-gray-500 hover:text-gray-700 text-2xl leading-none cursor-pointer"
                                >
                                    ×
                                </button>
                            </div>
                            {unreadCount > 0 && (
                                <button
                                    onClick={handleMarkAllAsRead}
                                    className="mt-2 text-sm text-blue-600 hover:text-blue-800 font-medium"
                                >
                                    Mark all as read
                                </button>
                            )}
                        </div>

                        <div className="p-4">
                            {isLoading && (
                                <div className="flex justify-center items-center py-8">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                                </div>
                            )}

                            {error && (
                                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
                                    <p className="text-sm">{error}</p>
                                    <button
                                        onClick={fetchNotifications}
                                        className="text-sm underline mt-2"
                                    >
                                        Try again
                                    </button>
                                </div>
                            )}

                            {!isLoading && !error && notifications.length === 0 && (
                                <div className="text-center py-8">
                                    <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <svg className="w-8 h-8 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                                            <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6z" />
                                        </svg>
                                    </div>
                                    <p className="text-gray-500 text-sm">No notifications yet</p>
                                    <p className="text-gray-400 text-xs mt-1">We'll notify you when something new arrives</p>
                                </div>
                            )}

                            {!isLoading && !error && notifications.length > 0 && (
                                <div className="space-y-3">
                                    {notifications.map((notification) => (
                                        <div
                                            key={notification.id}
                                            className={`notification_table_data relative ${!notification.isRead ? 'bg-blue-50 border-blue-200' : ''}`}
                                        >
                                            <div className="flex items-start gap-3">
                                                <div className={`p-2 rounded-full ${getNotificationColor(notification.type)}`}>
                                                    {getNotificationIcon(notification.type)}
                                                </div>
                                                <div className="flex-1">
                                                    <p className="text-sm font-medium text-gray-900">{notification.title}</p>
                                                    <p className="text-xs text-gray-500 mt-1">{notification.message}</p>
                                                    <p className="text-xs text-gray-400 mt-2">{formatTimeAgo(notification.createdAt)}</p>
                                                </div>
                                                <div className="flex flex-col items-end gap-2">
                                                    {!notification.isRead && (
                                                        <span className="new_notification text-xs">New</span>
                                                    )}
                                                    <button
                                                        onClick={() => handleDeleteNotification(notification.id)}
                                                        className="text-gray-400 hover:text-red-500 text-xs"
                                                        title="Delete notification"
                                                    >
                                                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                                        </svg>
                                                    </button>
                                                </div>
                                            </div>
                                            {!notification.isRead && (
                                                <button
                                                    onClick={() => handleMarkAsRead(notification.id)}
                                                    className="absolute bottom-2 right-2 text-xs text-blue-600 hover:text-blue-800"
                                                >
                                                    Mark as read
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}

                            {!isLoading && !error && notifications.length > 0 && (
                                <div className="mt-6 pt-4 border-t border-gray-200">
                                    <button className="w-full text-center text-sm text-blue-600 hover:text-blue-800 font-medium">
                                        View all notifications
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default NavBar
