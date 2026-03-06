export type BookingStatus = 'Pending' | 'Active' | 'Completed' | 'Cancelled' | 'Rejected';
export type FilterTab = 'All' | BookingStatus;

export interface Booking {
    id: string;
    reservation_id: string;
    customer: string;
    role: string;
    vehicle: string;
    startDate: string;
    endDate: string;
    amount: string;
    status: BookingStatus;
    facebookProfile?: string;
    startTime?: string;
    endTime?: string;
    pickUpLocation?: string;
    purpose?: string;
    totalCost?: string;
    discountApplied?: string;
    discountedPrice?: string;
    reservationFee?: string;
    referenceNumber?: string;
}

export const STATUS_STYLES: Record<BookingStatus, { dot: string; text: string; bg: string; badge: string }> = {
    Pending:   { dot: 'bg-amber-400',  text: 'text-amber-700',  bg: 'bg-amber-50',  badge: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200' },
    Active:    { dot: 'bg-blue-500',   text: 'text-blue-700',   bg: 'bg-blue-50',   badge: 'bg-blue-50 text-blue-700 ring-1 ring-blue-200' },
    Completed: { dot: 'bg-emerald-500', text: 'text-emerald-700', bg: 'bg-emerald-50', badge: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200' },
    Cancelled: { dot: 'bg-gray-400',   text: 'text-gray-600',   bg: 'bg-gray-50',   badge: 'bg-gray-100 text-gray-600 ring-1 ring-gray-200' },
    Rejected:  { dot: 'bg-red-500',    text: 'text-red-700',    bg: 'bg-red-50',    badge: 'bg-red-50 text-red-700 ring-1 ring-red-200' },
};
