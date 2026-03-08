'use client';

import { useState, useEffect } from 'react';
import RoleGuard from '../../components/dashboard/RoleGuard';
import {
    FaBuilding, FaEnvelope, FaPhone, FaMapMarkerAlt,
    FaCog, FaBell, FaCheck, FaSave, FaCalendarAlt, FaListOl,
} from 'react-icons/fa';

// ─── Types ───────────────────────────────────────────────────

type SystemPrefs = {
    itemsPerPage: number;
    dateFormat: string;
};

type NotificationPrefs = {
    emailNotifications: boolean;
    bookingAlerts: boolean;
    maintenanceReminders: boolean;
};

const DEFAULT_SYSTEM_PREFS: SystemPrefs = {
    itemsPerPage: 10,
    dateFormat: 'MM/DD/YYYY',
};

const DEFAULT_NOTIFICATION_PREFS: NotificationPrefs = {
    emailNotifications: true,
    bookingAlerts: true,
    maintenanceReminders: false,
};

// ─── Toggle Switch ────────────────────────────────────────────

function Toggle({ checked, onChange }: { checked: boolean; onChange: (val: boolean) => void }) {
    return (
        <button
            type="button"
            onClick={() => onChange(!checked)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 focus:outline-none cursor-pointer ${
                checked ? 'bg-gradient-to-r from-blue-500 to-indigo-500' : 'bg-gray-200'
            }`}
        >
            <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-md transition-transform duration-300 ${
                    checked ? 'translate-x-6' : 'translate-x-1'
                }`}
            />
        </button>
    );
}

// ─── Toast ────────────────────────────────────────────────────

function Toast({ message, onDone }: { message: string; onDone: () => void }) {
    useEffect(() => {
        const t = setTimeout(onDone, 3000);
        return () => clearTimeout(t);
    }, [onDone]);

    return (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-gray-900 text-white px-5 py-3.5 rounded-2xl shadow-2xl animate-fade-in-up">
            <div className="p-1.5 bg-emerald-500 rounded-full">
                <FaCheck className="w-3 h-3 text-white" />
            </div>
            <span className="text-sm font-semibold">{message}</span>
        </div>
    );
}

// ─── Section Card ─────────────────────────────────────────────

function SectionCard({ title, subtitle, icon, children }: {
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    children: React.ReactNode;
}) {
    return (
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 animate-fade-in-up">
            <div className="p-6 bg-gradient-to-r from-slate-50 to-gray-50 border-b border-gray-200 flex items-center gap-4">
                <div className="p-3 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-xl text-blue-600 shadow-sm border border-blue-100/50">
                    {icon}
                </div>
                <div>
                    <h2 className="text-xl font-bold text-gray-800">{title}</h2>
                    <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>
                </div>
            </div>
            <div className="p-6">{children}</div>
        </div>
    );
}

// ─── Main Page ────────────────────────────────────────────────

export default function SettingsPage() {
    const [systemPrefs, setSystemPrefs] = useState<SystemPrefs>(DEFAULT_SYSTEM_PREFS);
    const [notifPrefs, setNotifPrefs] = useState<NotificationPrefs>(DEFAULT_NOTIFICATION_PREFS);
    const [toast, setToast] = useState('');

    // Load from localStorage on mount
    useEffect(() => {
        try {
            const rawSystem = localStorage.getItem('vehix_settings');
            if (rawSystem) setSystemPrefs({ ...DEFAULT_SYSTEM_PREFS, ...JSON.parse(rawSystem) });

            const rawNotif = localStorage.getItem('vehix_notification_prefs');
            if (rawNotif) setNotifPrefs({ ...DEFAULT_NOTIFICATION_PREFS, ...JSON.parse(rawNotif) });
        } catch {
            // ignore parse errors — defaults will be used
        }
    }, []);

    function handleSave() {
        try {
            localStorage.setItem('vehix_settings', JSON.stringify(systemPrefs));
            localStorage.setItem('vehix_notification_prefs', JSON.stringify(notifPrefs));
            setToast('Settings saved successfully');
        } catch {
            setToast('Failed to save settings');
        }
    }

    function updateSystem<K extends keyof SystemPrefs>(key: K, value: SystemPrefs[K]) {
        setSystemPrefs(prev => ({ ...prev, [key]: value }));
    }

    function updateNotif<K extends keyof NotificationPrefs>(key: K, value: NotificationPrefs[K]) {
        setNotifPrefs(prev => ({ ...prev, [key]: value }));
    }

    const companyFields = [
        { label: 'Company Name', value: 'Queen Rent A Car Cebu', icon: <FaBuilding className="w-4 h-4" /> },
        { label: 'Email Address', value: 'info@vehix.com', icon: <FaEnvelope className="w-4 h-4" /> },
        { label: 'Phone Number', value: '+63 912 345 6789', icon: <FaPhone className="w-4 h-4" /> },
        { label: 'Address', value: 'Cebu City, Philippines', icon: <FaMapMarkerAlt className="w-4 h-4" /> },
    ];

    const notifItems: { key: keyof NotificationPrefs; label: string; description: string }[] = [
        {
            key: 'emailNotifications',
            label: 'Email Notifications',
            description: 'Receive system alerts and updates via email',
        },
        {
            key: 'bookingAlerts',
            label: 'Booking Alerts',
            description: 'Get notified when new bookings are made or updated',
        },
        {
            key: 'maintenanceReminders',
            label: 'Maintenance Reminders',
            description: 'Receive reminders for scheduled vehicle maintenance',
        },
    ];

    return (
        <RoleGuard requiredModule="settings">
            <div className="p-8 bg-gradient-to-br from-gray-50 via-slate-50 to-gray-100 min-h-screen">

                {/* Page Header */}
                <div className="mb-8 animate-fade-in-up">
                    <h1 className="text-3xl font-bold text-gray-800 mb-1">Settings</h1>
                    <p className="text-gray-500 text-sm">Manage system preferences and company configuration</p>
                </div>

                <div className="space-y-6">

                    {/* ── Company Information ─────────────────────────── */}
                    <SectionCard
                        title="Company Information"
                        subtitle="Read-only business details for Queen Rent A Car Cebu"
                        icon={<FaBuilding className="w-5 h-5" />}
                    >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {companyFields.map(field => (
                                <div
                                    key={field.label}
                                    className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl border border-gray-100 hover:bg-blue-50/40 hover:border-blue-100 transition-all duration-200"
                                >
                                    <div className="p-2.5 bg-white rounded-lg text-blue-500 shadow-sm border border-gray-100 mt-0.5">
                                        {field.icon}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-0.5">
                                            {field.label}
                                        </p>
                                        <p className="text-sm font-semibold text-gray-800 truncate">{field.value}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <p className="mt-4 text-xs text-gray-400 flex items-center gap-1.5">
                            <FaCog className="w-3 h-3" />
                            Company details are managed by the system administrator.
                        </p>
                    </SectionCard>

                    {/* ── System Preferences ──────────────────────────── */}
                    <SectionCard
                        title="System Preferences"
                        subtitle="Customize display and formatting options"
                        icon={<FaCog className="w-5 h-5" />}
                    >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Items Per Page */}
                            <div className="space-y-2">
                                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                                    <FaListOl className="w-4 h-4 text-blue-500" />
                                    Items Per Page
                                </label>
                                <p className="text-xs text-gray-400">Number of records shown per table page</p>
                                <select
                                    value={systemPrefs.itemsPerPage}
                                    onChange={e => updateSystem('itemsPerPage', Number(e.target.value))}
                                    className="w-full mt-1 px-4 py-2.5 border border-gray-200 rounded-xl bg-white text-sm font-medium text-gray-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all duration-200 cursor-pointer"
                                >
                                    {[10, 15, 25, 50].map(n => (
                                        <option key={n} value={n}>{n} rows</option>
                                    ))}
                                </select>
                            </div>

                            {/* Date Format */}
                            <div className="space-y-2">
                                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                                    <FaCalendarAlt className="w-4 h-4 text-blue-500" />
                                    Date Format
                                </label>
                                <p className="text-xs text-gray-400">How dates are displayed throughout the dashboard</p>
                                <select
                                    value={systemPrefs.dateFormat}
                                    onChange={e => updateSystem('dateFormat', e.target.value)}
                                    className="w-full mt-1 px-4 py-2.5 border border-gray-200 rounded-xl bg-white text-sm font-medium text-gray-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all duration-200 cursor-pointer"
                                >
                                    {['MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD'].map(fmt => (
                                        <option key={fmt} value={fmt}>{fmt}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Preview */}
                        <div className="mt-5 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100">
                            <p className="text-xs font-semibold text-blue-700 mb-1 uppercase tracking-wider">Preview</p>
                            <p className="text-sm text-blue-800">
                                Showing <span className="font-bold">{systemPrefs.itemsPerPage}</span> rows per page &bull; Dates displayed as{' '}
                                <span className="font-bold font-mono">{systemPrefs.dateFormat}</span>
                            </p>
                        </div>
                    </SectionCard>

                    {/* ── Notification Preferences ─────────────────────── */}
                    <SectionCard
                        title="Notification Preferences"
                        subtitle="Control which alerts and reminders you receive"
                        icon={<FaBell className="w-5 h-5" />}
                    >
                        <div className="space-y-4">
                            {notifItems.map((item, index) => (
                                <div
                                    key={item.key}
                                    className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100 hover:bg-blue-50/30 hover:border-blue-100 transition-all duration-200"
                                    style={{ animationDelay: `${index * 80}ms` }}
                                >
                                    <div className="flex-1 min-w-0 pr-4">
                                        <p className="text-sm font-semibold text-gray-800">{item.label}</p>
                                        <p className="text-xs text-gray-400 mt-0.5">{item.description}</p>
                                    </div>
                                    <Toggle
                                        checked={notifPrefs[item.key]}
                                        onChange={val => updateNotif(item.key, val)}
                                    />
                                </div>
                            ))}
                        </div>
                    </SectionCard>

                    {/* ── Save Button ──────────────────────────────────── */}
                    <div className="flex justify-end animate-fade-in-up" style={{ animationDelay: '300ms' }}>
                        <button
                            onClick={handleSave}
                            className="flex items-center gap-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold px-8 py-3 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 cursor-pointer"
                        >
                            <FaSave className="w-4 h-4" />
                            Save Changes
                        </button>
                    </div>

                </div>
            </div>

            {/* Toast */}
            {toast && <Toast message={toast} onDone={() => setToast('')} />}
        </RoleGuard>
    );
}
