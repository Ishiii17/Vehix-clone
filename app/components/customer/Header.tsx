'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useRef, useEffect } from 'react';
import { FaBell, FaUserCircle, FaCar, FaCheckCircle, FaTimesCircle, FaTicketAlt, FaExclamationCircle } from 'react-icons/fa';

// Sample notifications - initial data
const INITIAL_NOTIFICATIONS = [
    { id: 1, type: 'success', icon: FaCheckCircle, title: 'Booking Confirmed', message: 'Your booking for Toyota Vios has been confirmed', time: '5 min ago', read: false },
    { id: 2, type: 'info', icon: FaCar, title: 'Vehicle Ready', message: 'Your rental vehicle is ready for pickup at NAIA Terminal 3', time: '1 hour ago', read: false },
    { id: 3, type: 'warning', icon: FaExclamationCircle, title: 'Document Expiring', message: 'Your driver\'s license will expire in 30 days', time: '2 hours ago', read: false },
    { id: 4, type: 'success', icon: FaTicketAlt, title: 'Voucher Available', message: 'You have a new voucher: WEEKEND10', time: '1 day ago', read: true },
    { id: 5, type: 'error', icon: FaTimesCircle, title: 'Payment Failed', message: 'Your payment for booking BK-2024-003 failed', time: '2 days ago', read: true },
];

const NOTIFICATION_ICONS = {
    success: { bg: 'bg-green-100', text: 'text-green-600' },
    info: { bg: 'bg-blue-100', text: 'text-blue-600' },
    warning: { bg: 'bg-yellow-100', text: 'text-yellow-600' },
    error: { bg: 'bg-red-100', text: 'text-red-600' },
};

export default function CustomerHeader() {
    const pathname = usePathname();
    const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
    const [showNotifications, setShowNotifications] = useState(false);
    const [showNotificationsModal, setShowNotificationsModal] = useState(false);
    const [notificationFilter, setNotificationFilter] = useState<'all' | 'unread'>('all');
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setShowNotifications(false);
            }
        };

        if (showNotifications) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [showNotifications]);

    // Deduce title from pathname
    const getPageTitle = (path: string) => {
        if (path === '/customer') return 'Overview';
        const segment = path.split('/')[2];
        if (!segment) return 'Overview';

        // Handle multi-word segments or specific overrides
        if (segment === 'booking') return 'My Bookings';
        if (segment === 'cars') return 'Browse Cars';

        return segment.charAt(0).toUpperCase() + segment.slice(1);
    };

    const title = getPageTitle(pathname);
    const unreadCount = notifications.filter(n => !n.read).length;

    // Mark all notifications as read
    const handleMarkAllAsRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    };

    return (
        <header className="h-20 bg-white flex items-center justify-between px-8 sticky top-0 z-12 border-b border-gray-100">
            {/* Page Title */}
            <h1 className="text-2xl font-bold text-gray-800 tracking-tight">
                {title}
            </h1>

            {/* Right Actions */}
            <div className="flex items-center space-x-6">

                {/* Notifications */}
                <div className="relative" ref={dropdownRef}>
                    <button 
                        onClick={() => setShowNotifications(!showNotifications)}
                        className="relative p-2 text-gray-500 hover:text-primary transition-colors rounded-full hover:bg-gray-100"
                    >
                        <FaBell className="w-6 h-6" />
                        {unreadCount > 0 && (
                            <span className="absolute top-1.5 right-2 w-5 h-5 bg-red-500 text-white text-xs font-bold flex items-center justify-center rounded-full border-2 border-white">
                                {unreadCount}
                            </span>
                        )}
                    </button>

                    {/* Notification Dropdown */}
                    {showNotifications && (
                        <div className="absolute right-0 mt-2 w-96 bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden animate-fade-in">
                            {/* Header */}
                            <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                                <h3 className="text-lg font-bold text-gray-900">Notifications</h3>
                                {unreadCount > 0 && (
                                    <span className="text-xs font-semibold text-primary">
                                        {unreadCount} new
                                    </span>
                                )}
                            </div>

                            {/* Notifications List */}
                            <div className="max-h-96 overflow-y-auto">
                                {notifications.length > 0 ? (
                                    notifications.map((notification) => {
                                        const Icon = notification.icon;
                                        const iconStyle = NOTIFICATION_ICONS[notification.type as keyof typeof NOTIFICATION_ICONS];
                                        
                                        return (
                                            <div
                                                key={notification.id}
                                                className={`px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors border-b border-gray-100 ${!notification.read ? 'bg-blue-50/30' : ''}`}
                                            >
                                                <div className="flex items-start gap-3">
                                                    <div className={`shrink-0 w-10 h-10 ${iconStyle.bg} ${iconStyle.text} rounded-full flex items-center justify-center`}>
                                                        <Icon className="w-5 h-5" />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-start justify-between gap-2">
                                                            <p className="text-sm font-semibold text-gray-900">{notification.title}</p>
                                                            {!notification.read && (
                                                                <span className="w-2 h-2 bg-primary rounded-full shrink-0 mt-1"></span>
                                                            )}
                                                        </div>
                                                        <p className="text-xs text-gray-600 mt-0.5 line-clamp-2">{notification.message}</p>
                                                        <p className="text-xs text-gray-400 mt-1">{notification.time}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })
                                ) : (
                                    <div className="px-4 py-8 text-center text-gray-400">
                                        <FaBell className="w-12 h-12 mx-auto mb-3 opacity-30" />
                                        <p className="text-sm">No notifications</p>
                                    </div>
                                )}
                            </div>

                            {/* Footer */}
                            {notifications.length > 0 && (
                                <div className="px-4 py-3 border-t border-gray-200 bg-gray-50">
                                    <button 
                                        onClick={() => {
                                            setShowNotificationsModal(true);
                                            setShowNotifications(false);
                                        }}
                                        className="w-full text-sm font-semibold text-primary hover:text-primary/80 transition-colors"
                                    >
                                        See all notifications
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Profile */}
                <div className="flex items-center space-x-3 pl-6 border-l border-gray-200">
                    <div className="text-right hidden md:block">
                        <p className="text-sm font-semibold text-gray-900">John Doe</p>
                        <p className="text-xs text-gray-500">Customer</p>
                    </div>
                    <Link href="/customer/profile" className="text-gray-400 hover:text-gray-600 transition-colors">
                        <FaUserCircle className="w-10 h-10" />
                    </Link>
                </div>
            </div>

            {/* Notifications Modal */}
            {showNotificationsModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[80vh] flex flex-col">
                        {/* Modal Header */}
                        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                            <h2 className="text-2xl font-bold text-gray-900">Notifications</h2>
                            <button 
                                onClick={() => setShowNotificationsModal(false)}
                                className="text-gray-400 hover:text-gray-600 transition-colors"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {/* Tabs and Actions */}
                        <div className="px-6 py-3 border-b border-gray-200 flex items-center justify-between">
                            <div className="flex gap-2">
                                <button 
                                    onClick={() => setNotificationFilter('all')}
                                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                                        notificationFilter === 'all' 
                                            ? 'bg-primary text-white' 
                                            : 'text-gray-600 hover:bg-gray-100'
                                    }`}
                                >
                                    All
                                </button>
                                <button 
                                    onClick={() => setNotificationFilter('unread')}
                                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                                        notificationFilter === 'unread' 
                                            ? 'bg-primary text-white' 
                                            : 'text-gray-600 hover:bg-gray-100'
                                    }`}
                                >
                                    Unread ({unreadCount})
                                </button>
                            </div>
                            <button 
                                onClick={handleMarkAllAsRead}
                                className="text-sm font-semibold text-primary hover:text-primary/80 transition-colors"
                            >
                                Mark all as read
                            </button>
                        </div>

                        {/* Notifications List */}
                        <div className="flex-1 overflow-y-auto">
                            {notifications
                                .filter(n => notificationFilter === 'all' || !n.read)
                                .map((notification) => {
                                    const Icon = notification.icon;
                                    const iconStyle = NOTIFICATION_ICONS[notification.type as keyof typeof NOTIFICATION_ICONS];
                                    
                                    return (
                                        <div
                                            key={notification.id}
                                            className={`px-6 py-4 hover:bg-gray-50 cursor-pointer transition-colors border-b border-gray-100 ${
                                                !notification.read ? 'bg-blue-50/30' : ''
                                            }`}
                                        >
                                            <div className="flex items-start gap-4">
                                                <div className={`shrink-0 w-12 h-12 ${iconStyle.bg} ${iconStyle.text} rounded-full flex items-center justify-center`}>
                                                    <Icon className="w-6 h-6" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-start justify-between gap-2">
                                                        <p className="text-base font-semibold text-gray-900">{notification.title}</p>
                                                        {!notification.read && (
                                                            <span className="w-2.5 h-2.5 bg-primary rounded-full shrink-0 mt-1.5"></span>
                                                        )}
                                                    </div>
                                                    <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                                                    <p className="text-xs text-gray-400 mt-2">{notification.time}</p>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            }
                        </div>
                    </div>
                </div>
            )}

            <style jsx>{`
                @keyframes fade-in {
                    from {
                        opacity: 0;
                        transform: translateY(-10px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                .animate-fade-in {
                    animation: fade-in 0.2s ease-out;
                }
            `}</style>
        </header>
    );
}