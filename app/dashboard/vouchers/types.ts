export interface RedemptionHistory {
    date: string;
    customer: string;
    bookingId: string;
    discount: string;
}

export interface Voucher {
    id: string;
    code: string;
    discount: string;
    validFrom: string;
    validUntil: string;
    limit: number;
    used: number;
    status: 'Active' | 'Expired' | 'Disabled';
    redemptionHistory?: RedemptionHistory[];
    // Raw DB values for edit form pre-filling
    rawValidFrom: string;
    rawValidUntil: string;
    rawDiscountType: 'percentage' | 'fixed';
    rawDiscountValue: number;
}

export interface CreateVoucherForm {
    promoCode: string;
    discountType: 'percentage' | 'fixed';
    discountValue: string;
    startsOn: string;
    endsOn: string;
    maxUses: string;
}

export const STATUS_COLORS: Record<string, string> = {
    Active: 'bg-gradient-to-r from-emerald-500 to-green-500 text-white shadow-sm',
    Expired: 'bg-gradient-to-r from-rose-500 to-red-500 text-white shadow-sm',
    Disabled: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm',
};
