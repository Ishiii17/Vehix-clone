'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useRef, useEffect } from 'react';
import { FaBell, FaUserCircle } from 'react-icons/fa';
import { supabase } from '../../lib/supabase';
import { useAuthState } from '../../contexts/AuthContext';

interface Notification {
    id: string;
    title: string;
    message: string;
    timestamp: string;
    read: boolean;
}

function formatRelativeTime(iso: string): string {
    if (!iso) return '';
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins} min ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    const days = Math.floor(hours / 24);
    return `${days} day${days > 1 ? 's' : ''} ago`;
}

export default function CustomerHeader() {
    const pathname = usePathname();
    const { user } = useAuthState();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [showNotifications, setShowNotifications] = useState(false);
    const [showNotificationsModal, setShowNotificationsModal] = useState(false);
    const [notificationFilter, setNotificationFilter] = useState<'all' | 'unread'>('all');
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!user?.id) return;
        const userId = user.id;
        async function fetchNotifications() {
            const { data, error } = await supabase
                .from('notifications')
                .select('notif_id, title, content, timestamp, is_read')
                .eq('user_id', userId)
                .order('timestamp', { ascending: false })
                .limit(20);
            if (error) {
                console.error('fetchNotifications error:', error.message);
                return;
            }
            setNotifications((data ?? []).map((n: Record<string, unknown>) => ({
                id: String(n.notif_id ?? ''),
                title: String(n.title ?? ''),
                message: String(n.content ?? ''),
                timestamp: String(n.timestamp ?? ''),
                read: Boolean(n.is_read),
            })));
        }
        fetchNotifications();
    }, [user?.id]);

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

    const getPageTitle = (path: string) => {
        if (path === '/customer') return 'Overview';
        const segment = path.split('/')[2];
        if (!segment) return 'Overview';
        if (segment === 'bookings') return 'Checkout';
        if (segment === 'browse-cars') return 'Browse Cars';
        if (segment === 'my-bookings') return 'My Reservations';
        return segment.charAt(0).toUpperCase() + segment.slice(1);
    };

    const title = getPageTitle(pathname);
    const unreadCount = notifications.filter(n => !n.read).length;

    const handleMarkAllAsRead = async () => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        if (!user?.id) return;
        await supabase
            .from('notifications')
            .update({ is_read: true })
            .eq('user_id', user.id)
            .eq('is_read', false);
    };

    const displayName = user?.name || 'Customer';
    const displayRole = user?.role
        ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
        : 'Customer';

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
                            <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                                <h3 className="text-lg font-bold text-gray-900">Notifications</h3>
                                {unreadCount > 0 && (
                                    <span className="text-xs font-semibold text-primary">{unreadCount} new</span>
                                )}
                            </div>

                            <div className="max-h-96 overflow-y-auto">
                                {notifications.length > 0 ? (
                                    notifications.map((n) => (
                                        <div
                                            key={n.id}
                                            className={`px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors border-b border-gray-100 ${!n.read ? 'bg-blue-50/30' : ''}`}
                                        >
                                            <div className="flex items-start gap-3">
                                                <div className="shrink-0 w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
                                                    <FaBell className="w-5 h-5" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-start justify-between gap-2">
                                                        <p className="text-sm font-semibold text-gray-900">{n.title}</p>
                                                        {!n.read && (
                                                            <span className="w-2 h-2 bg-primary rounded-full shrink-0 mt-1" />
                                                        )}
                                                    </div>
                                                    <p className="text-xs text-gray-600 mt-0.5 line-clamp-2">{n.message}</p>
                                                    <p className="text-xs text-gray-400 mt-1">{formatRelativeTime(n.timestamp)}</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="px-4 py-8 text-center text-gray-400">
                                        <FaBell className="w-12 h-12 mx-auto mb-3 opacity-30" />
                                        <p className="text-sm">No notifications</p>
                                    </div>
                                )}
                            </div>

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
                        <p className="text-sm font-semibold text-gray-900">{displayName}</p>
                        <p className="text-xs text-gray-500">{displayRole}</p>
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

                        <div className="px-6 py-3 border-b border-gray-200 flex items-center justify-between">
                            <div className="flex gap-2">
                                <button
                                    onClick={() => setNotificationFilter('all')}
                                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${notificationFilter === 'all' ? 'bg-primary text-white' : 'text-gray-600 hover:bg-gray-100'}`}
                                >
                                    All
                                </button>
                                <button
                                    onClick={() => setNotificationFilter('unread')}
                                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${notificationFilter === 'unread' ? 'bg-primary text-white' : 'text-gray-600 hover:bg-gray-100'}`}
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

                        <div className="flex-1 overflow-y-auto">
                            {notifications.filter(n => notificationFilter === 'all' || !n.read).length === 0 ? (
                                <div className="px-6 py-12 text-center text-gray-400">
                                    <FaBell className="w-12 h-12 mx-auto mb-3 opacity-30" />
                                    <p className="text-sm">No notifications</p>
                                </div>
                            ) : notifications
                                .filter(n => notificationFilter === 'all' || !n.read)
                                .map((n) => (
                                    <div
                                        key={n.id}
                                        className={`px-6 py-4 hover:bg-gray-50 cursor-pointer transition-colors border-b border-gray-100 ${!n.read ? 'bg-blue-50/30' : ''}`}
                                    >
                                        <div className="flex items-start gap-4">
                                            <div className="shrink-0 w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
                                                <FaBell className="w-6 h-6" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-start justify-between gap-2">
                                                    <p className="text-base font-semibold text-gray-900">{n.title}</p>
                                                    {!n.read && (
                                                        <span className="w-2.5 h-2.5 bg-primary rounded-full shrink-0 mt-1.5" />
                                                    )}
                                                </div>
                                                <p className="text-sm text-gray-600 mt-1">{n.message}</p>
                                                <p className="text-xs text-gray-400 mt-2">{formatRelativeTime(n.timestamp)}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            }
                        </div>
                    </div>
                </div>
            )}

            <style jsx>{`
                @keyframes fade-in {
                    from { opacity: 0; transform: translateY(-10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in {
                    animation: fade-in 0.2s ease-out;
                }
            `}</style>
        </header>
    );
}
