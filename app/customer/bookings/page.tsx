'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FaClipboardList, FaUsers, FaCar, FaCog, FaGasPump, FaTimes, FaCheckCircle, FaCalendarAlt, FaClock, FaPlus, FaSpinner, FaIdCard, FaFileAlt, FaUpload } from 'react-icons/fa';
import { useCart } from '../../contexts/CartContext';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';

export default function CheckoutPage() {
    const { items, removeCar, updateItem, clearCart } = useCart();
    const { user } = useAuth();
    const router = useRouter();

    // Voucher
    const [voucherCode, setVoucherCode] = useState('');
    const [appliedVoucher, setAppliedVoucher] = useState<{ voucher_id: string; code: string; discount_type: string; discount_value: number; times_used: number } | null>(null);
    const [voucherError, setVoucherError] = useState('');

    // Document uploads
    const [docFiles, setDocFiles] = useState<Record<string, { file: File; name: string }>>({});
    const [docUploading, setDocUploading] = useState<string | null>(null);

    // Submit state
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [submitError, setSubmitError] = useState('');

    const getRentalDays = (startDate: string, endDate: string) => {
        if (!startDate || !endDate) return 0;
        const start = new Date(startDate);
        const end = new Date(endDate);
        const diff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
        return diff > 0 ? diff : 0;
    };

    const costBreakdown = useMemo(() => {
        let subtotal = 0;
        const perCar: { name: string; days: number; rate: number; total: number }[] = [];

        items.forEach((item) => {
            const days = getRentalDays(item.startDate, item.endDate);
            const total = item.car.rate_per_day * days;
            perCar.push({
                name: `${item.car.brand} ${item.car.model}`,
                days,
                rate: item.car.rate_per_day,
                total,
            });
            subtotal += total;
        });

        let discount = 0;
        if (appliedVoucher) {
            if (appliedVoucher.discount_type === 'percentage') {
                discount = Math.round(subtotal * (appliedVoucher.discount_value / 100));
            } else {
                discount = appliedVoucher.discount_value;
            }
        }
        const totalCost = Math.max(subtotal - discount, 0);

        return { perCar, subtotal, discount, totalCost };
    }, [items, appliedVoucher]);

    const applyVoucher = async () => {
        setVoucherError('');
        if (!voucherCode.trim()) return;

        const { data, error } = await supabase
            .from('vouchers')
            .select('voucher_id, voucher_code, discount_type, discount_value, valid_from, valid_until, max_uses, times_used, status')
            .eq('voucher_code', voucherCode.trim())
            .single();

        if (error || !data) {
            setVoucherError('Invalid voucher code.');
            setAppliedVoucher(null);
            return;
        }

        if (data.status !== 'active') {
            setVoucherError('This voucher is no longer active.');
            setAppliedVoucher(null);
            return;
        }

        const now = new Date().toISOString().split('T')[0];
        if (data.valid_from && now < data.valid_from) {
            setVoucherError('This voucher is not yet valid.');
            setAppliedVoucher(null);
            return;
        }
        if (data.valid_until && now > data.valid_until) {
            setVoucherError('This voucher has expired.');
            setAppliedVoucher(null);
            return;
        }
        if (data.max_uses > 0 && data.times_used >= data.max_uses) {
            setVoucherError('This voucher has reached its usage limit.');
            setAppliedVoucher(null);
            return;
        }

        setAppliedVoucher({
            voucher_id: data.voucher_id,
            code: data.voucher_code,
            discount_type: data.discount_type,
            discount_value: data.discount_value,
            times_used: data.times_used,
        });
    };

    const formatDate = (dateStr: string) => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const handleDocSelect = (docType: string, e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setDocFiles(prev => ({ ...prev, [docType]: { file, name: file.name } }));
    };

    const uploadDocuments = async (userId: string) => {
        const entries = Object.entries(docFiles);
        if (entries.length === 0) return;

        for (const [docType, { file }] of entries) {
            const ext = file.name.split('.').pop() ?? 'jpg';
            const filePath = `${userId}/${docType}_${Date.now()}.${ext}`;

            const { error: uploadError } = await supabase.storage
                .from('documents')
                .upload(filePath, file, { upsert: true });
            if (uploadError) throw uploadError;

            const { data: urlData } = supabase.storage
                .from('documents')
                .getPublicUrl(filePath);

            const { error: dbError } = await supabase.from('documents').insert({
                user_id: userId,
                document_type: docType,
                image_url: urlData.publicUrl,
            });
            if (dbError) throw dbError;
        }
    };

    const canSubmit = items.length > 0 && items.every(item => item.startDate && item.endDate && item.pickupLocation) && !isSubmitting;

    const handleSubmitBooking = async () => {
        if (!user || !canSubmit) return;
        setIsSubmitting(true);
        setSubmitError('');

        const today = new Date().toISOString().split('T')[0];
        const pastDateItem = items.find(item => item.startDate < today || item.endDate < today);
        if (pastDateItem) {
            setSubmitError('Booking dates cannot be in the past.');
            setIsSubmitting(false);
            return;
        }

        try {
            // Calculate per-car prices, applying voucher discount proportionally
            const subtotal = costBreakdown.subtotal;
            const discount = costBreakdown.discount;

            const reservations = items.map(item => {
                const fullPrice = item.car.rate_per_day * getRentalDays(item.startDate, item.endDate);
                // Distribute discount proportionally across cars
                const carDiscount = subtotal > 0 ? Math.round(discount * (fullPrice / subtotal)) : 0;
                const discountedPrice = Math.max(fullPrice - carDiscount, 0);

                return {
                    car_id: item.car.car_id,
                    user_id: user.id,
                    rental_price: discountedPrice,
                    status: 'pending',
                    start_date: item.startDate,
                    end_date: item.endDate,
                    pickup_location: item.pickupLocation,
                };
            });

            // Atomic booking + voucher update via RPC (single transaction)
            const { error } = await supabase.rpc('create_booking_with_voucher', {
                p_reservations: reservations,
                p_voucher_id: appliedVoucher?.voucher_id ?? null,
            });

            if (error) throw error;

            // Upload documents if any were selected
            if (Object.keys(docFiles).length > 0) {
                await uploadDocuments(user.id);
            }

            clearCart();
            setShowSuccess(true);
        } catch (err) {
            console.error('Booking error:', err);
            setSubmitError('Failed to submit booking. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (showSuccess) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-12 text-center w-full max-w-md">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <FaCheckCircle className="w-8 h-8 text-green-500" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Booking Submitted!</h3>
                    <p className="text-sm text-gray-500 mb-6">
                        Your reservation request has been submitted successfully. We&apos;ll review your booking and notify you once it&apos;s confirmed.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3 justify-center">
                        <button
                            onClick={() => router.push('/customer/my-bookings')}
                            className="px-5 py-2.5 bg-gray-900 text-white text-sm font-semibold rounded-lg hover:bg-gray-800 transition-colors"
                        >
                            View My Reservations
                        </button>
                        <button
                            onClick={() => router.push('/customer/browse-cars')}
                            className="px-5 py-2.5 bg-white border border-gray-300 text-gray-700 text-sm font-semibold rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            Browse More Cars
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col lg:flex-row gap-6" style={{ alignItems: 'flex-start' }}>
            {/* Left - Main Booking Form */}
            <div className="flex-1 min-w-0 space-y-8">

                {/* Header + Vehicle Cards */}
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
                    <div className="flex items-center gap-3 mb-1">
                        <FaClipboardList className="w-6 h-6 text-red-800" />
                        <h2 className="text-2xl font-bold text-gray-900">Checkout</h2>
                    </div>
                    <p className="text-sm text-gray-500 ml-0 sm:ml-9">Review your selected vehicles and fill in booking details.</p>

                    <h3 className="text-lg font-bold text-gray-900 mt-6 mb-4">Selected Vehicles</h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {items.map((item) => (
                            <div key={item.car.car_id} className="rounded-xl border border-gray-200 overflow-hidden transition-all relative hover:shadow-md">
                                <button
                                    onClick={() => removeCar(item.car.car_id)}
                                    className="absolute top-2 right-2 z-10 w-6 h-6 bg-white rounded-full shadow-md flex items-center justify-center text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                                >
                                    <FaTimes className="w-3 h-3" />
                                </button>

                                <div className="h-36 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                                    <svg className="w-16 h-16 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
                                    </svg>
                                </div>

                                <div className="p-3">
                                    <h4 className="text-sm font-bold text-gray-900 mb-1.5">{item.car.brand} {item.car.model} {item.car.year}</h4>
                                    <div className="grid grid-cols-2 gap-y-1 gap-x-2 mb-2 text-xs text-gray-700">
                                        <div className="flex items-center gap-1">
                                            <FaUsers className="w-2.5 h-2.5 text-red-700" />
                                            <span>{item.car.capacity} seater</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <FaCar className="w-2.5 h-2.5 text-red-700" />
                                            <span>{item.car.type}</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <FaCog className="w-2.5 h-2.5 text-red-700" />
                                            <span>{item.car.transmission}</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <FaGasPump className="w-2.5 h-2.5 text-red-700" />
                                            <span>{item.car.fuel_type}</span>
                                        </div>
                                    </div>
                                    <p className="text-xs">
                                        <FaClock className="inline w-2.5 h-2.5 text-red-700 mr-1" />
                                        <span className="text-gray-700">1 day </span>
                                        <span className="font-bold text-gray-900">₱{item.car.rate_per_day.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
                                    </p>
                                </div>
                            </div>
                        ))}

                        {/* Add More Vehicle box */}
                        <Link
                            href="/customer/browse-cars"
                            className="rounded-xl border-2 border-dashed border-gray-300 hover:border-red-400 transition-all flex flex-col items-center justify-center min-h-[280px] cursor-pointer group"
                        >
                            <div className="w-14 h-14 bg-gray-100 group-hover:bg-red-50 rounded-full flex items-center justify-center mb-3 transition-colors">
                                <FaPlus className="w-6 h-6 text-gray-400 group-hover:text-red-600 transition-colors" />
                            </div>
                            <p className="text-sm font-semibold text-gray-500 group-hover:text-red-700 transition-colors">Add More Vehicles</p>
                            <p className="text-xs text-gray-400 mt-1">Browse available cars</p>
                        </Link>
                    </div>
                </div>

                {/* Per-Vehicle Booking Details */}
                {items.map((item, index) => (
                    <div key={item.car.car_id} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-1">Booking Details — {item.car.brand} {item.car.model} {item.car.year}</h3>
                        <p className="text-sm text-gray-500 mb-6">Vehicle {index + 1} of {items.length}</p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Start Date <span className="text-red-500">*</span></label>
                                <input
                                    type="date"
                                    value={item.startDate}
                                    min={new Date().toISOString().split('T')[0]}
                                    onChange={(e) => updateItem(item.car.car_id, { startDate: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Return Date <span className="text-red-500">*</span></label>
                                <input
                                    type="date"
                                    value={item.endDate}
                                    min={item.startDate || new Date().toISOString().split('T')[0]}
                                    onChange={(e) => updateItem(item.car.car_id, { endDate: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Start Time</label>
                                <input
                                    type="time"
                                    value={item.startTime}
                                    onChange={(e) => updateItem(item.car.car_id, { startTime: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Return Time</label>
                                <input
                                    type="time"
                                    value={item.endTime}
                                    onChange={(e) => updateItem(item.car.car_id, { endTime: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Pick-Up Location <span className="text-red-500">*</span></label>
                                <input
                                    type="text"
                                    value={item.pickupLocation}
                                    onChange={(e) => updateItem(item.car.car_id, { pickupLocation: e.target.value })}
                                    placeholder="Enter pick-up location"
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none"
                                />
                            </div>
                        </div>

                        <div className="mt-5">
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Purpose of Travel</label>
                            <textarea
                                value={item.purpose}
                                onChange={(e) => updateItem(item.car.car_id, { purpose: e.target.value })}
                                placeholder="e.g. Vacation trip, Business trip..."
                                rows={3}
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none resize-none"
                            />
                        </div>
                    </div>
                ))}

                {/* Document Uploads */}
                {items.length > 0 && (
                    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
                        <div className="flex items-center gap-3 mb-1">
                            <FaIdCard className="w-5 h-5 text-red-800" />
                            <h3 className="text-lg font-bold text-gray-900">Required Documents</h3>
                        </div>
                        <p className="text-sm text-gray-500 mb-6 ml-0 sm:ml-8">Upload your identification documents for verification. These will be reviewed by the admin.</p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {[
                                { key: 'government_id', label: 'Government ID', desc: 'Valid government-issued ID (PhilSys, Passport, etc.)' },
                                { key: 'drivers_license', label: "Driver's License", desc: 'Valid Philippine or international driver\'s license' },
                                { key: 'payment_proof', label: 'Payment Proof', desc: 'Screenshot or receipt of reservation fee payment' },
                            ].map((doc) => (
                                <div key={doc.key} className="border border-gray-200 rounded-xl p-4 hover:border-red-300 transition-colors">
                                    <div className="flex items-start gap-3 mb-3">
                                        <div className="p-2 bg-gray-100 rounded-lg shrink-0">
                                            <FaFileAlt className="w-4 h-4 text-gray-600" />
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-bold text-gray-900">{doc.label}</h4>
                                            <p className="text-xs text-gray-500 mt-0.5">{doc.desc}</p>
                                        </div>
                                    </div>
                                    {docFiles[doc.key] ? (
                                        <div className="flex items-center gap-2 p-2 bg-green-50 border border-green-200 rounded-lg">
                                            <FaCheckCircle className="w-4 h-4 text-green-600 shrink-0" />
                                            <span className="text-xs text-green-800 font-semibold truncate flex-1">{docFiles[doc.key].name}</span>
                                            <button
                                                onClick={() => setDocFiles(prev => { const n = { ...prev }; delete n[doc.key]; return n; })}
                                                className="text-gray-400 hover:text-red-500 transition-colors shrink-0"
                                            >
                                                <FaTimes className="w-3 h-3" />
                                            </button>
                                        </div>
                                    ) : (
                                        <label className="block">
                                            <input
                                                type="file"
                                                accept="image/*,.pdf"
                                                className="hidden"
                                                onChange={(e) => handleDocSelect(doc.key, e)}
                                            />
                                            <div className="flex items-center justify-center gap-2 px-4 py-2.5 border-2 border-dashed border-gray-300 rounded-lg text-sm text-gray-500 hover:border-red-400 hover:text-red-600 transition-colors cursor-pointer">
                                                <FaUpload className="w-3.5 h-3.5" />
                                                <span className="font-semibold">Choose File</span>
                                            </div>
                                        </label>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {items.length === 0 && (
                    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 md:p-12 text-center">
                        <FaCar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-xl font-semibold text-gray-500 mb-2">Your cart is empty</h3>
                        <p className="text-gray-400 mb-6">Browse available cars and add them to your cart to get started.</p>
                        <Link
                            href="/customer/browse-cars"
                            className="inline-block px-6 py-2.5 bg-red-800 text-white text-sm font-bold rounded-lg hover:bg-red-900 transition-colors"
                        >
                            Browse Cars
                        </Link>
                    </div>
                )}
            </div>

            {/* Right - Booking Summary Sidebar */}
            {items.length > 0 && (
                <div className="w-full lg:w-96 lg:shrink-0 lg:sticky lg:top-6">
                    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
                        <h3 className="text-xl font-bold text-gray-900 mb-5">Booking Summary</h3>

                        {/* Selected Vehicles */}
                        <div className="mb-5 pb-5" style={{ borderBottom: '2px solid #374151' }}>
                            <p className="text-base font-bold text-gray-800 mb-3">Vehicle ({items.length})</p>
                            {items.map((item, index) => {
                                const days = getRentalDays(item.startDate, item.endDate);
                                return (
                                    <div key={item.car.car_id} className="mb-4">
                                        <p className="text-base font-semibold text-gray-900">{index + 1}. {item.car.brand} {item.car.model}</p>
                                        <div className="flex items-center gap-1.5 text-sm text-gray-600 mt-1">
                                            <FaCalendarAlt className="w-3 h-3 text-red-700" />
                                            <span>Rental Period: {formatDate(item.startDate)} - {formatDate(item.endDate)}</span>
                                        </div>
                                        <div className="flex items-center gap-1.5 text-sm text-gray-600 mt-0.5">
                                            <FaClock className="w-3 h-3 text-gray-500" />
                                            <span>Rental Duration: {days} Day{days !== 1 ? 's' : ''}</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Voucher */}
                        <div className="mb-5 pb-5" style={{ borderBottom: '2px solid #374151' }}>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={voucherCode}
                                    onChange={(e) => setVoucherCode(e.target.value)}
                                    placeholder="Enter voucher code"
                                    className="flex-1 px-3 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none"
                                />
                                <button
                                    onClick={applyVoucher}
                                    className="px-5 py-2.5 bg-red-800 text-white text-sm font-bold rounded-lg hover:bg-red-900 transition-colors"
                                >
                                    Apply
                                </button>
                            </div>
                            {voucherError && <p className="text-xs text-red-600 mt-1">{voucherError}</p>}
                            {appliedVoucher && (
                                <p className="text-xs text-green-600 mt-1 font-semibold">
                                    Voucher &quot;{appliedVoucher.code}&quot; applied! {appliedVoucher.discount_type === 'percentage' ? `${appliedVoucher.discount_value}% off` : `₱${appliedVoucher.discount_value} off`}
                                </p>
                            )}
                        </div>

                        {/* Cost Breakdown */}
                        <div className="space-y-3">
                            {costBreakdown.perCar.map((item, i) => (
                                <div key={i} className="flex justify-between items-start">
                                    <span className="text-sm text-gray-700">{item.name} (₱{item.rate.toLocaleString()} x {item.days} day{item.days !== 1 ? 's' : ''}):</span>
                                    <span className="font-semibold text-gray-900 text-sm whitespace-nowrap ml-2">₱{item.total.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
                                </div>
                            ))}

                            {appliedVoucher && costBreakdown.discount > 0 && (
                                <div className="flex justify-between items-start text-green-700">
                                    <span className="text-sm">Voucher Discount:</span>
                                    <span className="font-semibold text-sm whitespace-nowrap ml-2">- ₱{costBreakdown.discount.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
                                </div>
                            )}

                            <div className="flex justify-between items-center pt-4 mt-3" style={{ borderTop: '2px solid #374151' }}>
                                <span className="text-base font-bold text-gray-900">Total Cost:</span>
                                <span className="text-base font-bold text-red-700">₱{costBreakdown.totalCost.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
                            </div>
                        </div>

                        {/* Note */}
                        <div className="mt-5 p-4 bg-gray-50 rounded-lg border border-gray-200">
                            <p className="text-sm font-bold text-gray-800 mb-1">Note:</p>
                            <p className="text-sm text-gray-700">Your booking will be reviewed by the admin. You will receive a notification once it&apos;s confirmed.</p>
                        </div>

                        {/* Error */}
                        {submitError && (
                            <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                                {submitError}
                            </div>
                        )}

                        {/* Submit Button */}
                        <button
                            onClick={handleSubmitBooking}
                            disabled={!canSubmit}
                            className={`w-full mt-5 px-4 py-3.5 text-white text-base font-bold rounded-xl transition-colors flex items-center justify-center gap-2 ${canSubmit
                                ? 'bg-red-800 hover:bg-red-900'
                                : 'bg-gray-300 cursor-not-allowed'
                                }`}
                        >
                            {isSubmitting && <FaSpinner className="w-4 h-4 animate-spin" />}
                            {isSubmitting ? 'Submitting...' : 'Submit Booking'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
