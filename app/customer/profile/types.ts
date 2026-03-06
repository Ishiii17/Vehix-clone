// Customer Profile Types, Constants & Helpers

export type VoucherItem = {
    code: string;
    discount: string;
    description: string;
    validUntil: string;
    used: boolean;
};

export type InspectionHistoryItem = {
    date: string;
    vehicle: string;
    bookingId: string;
    status: string;
    notes: string;
};

export type BookingHistoryItem = {
    id: string;
    vehicle: string;
    plateNumber: string;
    startDate: string;
    endDate: string;
    amount: number;
    status: string;
    pickupLocation: string;
    returnLocation: string;
};

export type DocumentItem = {
    type: string;
    name: string;
    status: string;
    uploadedDate: string;
    expiryDate: string | null;
    fileUrl: string | null;
};

// ─── Status Styles ───────────────────────────────────────────

export const STATUS_STYLES: Record<string, string> = {
    completed: 'bg-gray-100 text-gray-700 border-gray-200',
    active: 'bg-green-100 text-green-700 border-green-200',
    upcoming: 'bg-blue-100 text-blue-700 border-blue-200',
    cancelled: 'bg-red-100 text-red-700 border-red-200',
    passed: 'bg-green-100 text-green-700 border-green-200',
    failed: 'bg-red-100 text-red-700 border-red-200',
    verified: 'bg-green-100 text-green-700 border-green-200',
    pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    expired: 'bg-red-100 text-red-700 border-red-200',
    not_uploaded: 'bg-gray-100 text-gray-500 border-gray-200',
};

// ─── Helper Functions ────────────────────────────────────────

export const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
};

export const validateEmail = (email: string) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
};

export const validatePhone = (phone: string) => {
    const regex = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/;
    return regex.test(phone.replace(/\s/g, ''));
};

export const calculatePasswordStrength = (password: string): { strength: number; label: string; color: string } => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;

    if (strength <= 2) return { strength: 33, label: 'Weak', color: 'bg-red-500' };
    if (strength <= 3) return { strength: 66, label: 'Medium', color: 'bg-yellow-500' };
    return { strength: 100, label: 'Strong', color: 'bg-green-500' };
};
