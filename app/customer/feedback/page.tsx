'use client';

import { useState, useEffect } from 'react';
import { FaStar, FaRegStar, FaCheckCircle, FaCar, FaUser, FaComments, FaThumbsUp, FaSpinner, FaExclamationCircle } from 'react-icons/fa';

// ─── TypeScript Interfaces ───────────────────────────────────────

interface Booking {
    id: string;
    vehicleModel: string;
    plateNumber: string;
    completedDate: string;
    customerId?: string;
}

interface FeedbackFormData {
    bookingId: string;
    vehicleRating: number;
    serviceRating: number;
    overallRating: number;
    comments: string;
    wouldRecommend: boolean | null;
}

interface FeedbackSubmissionPayload {
    bookingId: string;
    vehicleRating: number;
    serviceRating: number;
    overallRating: number;
    comments: string;
    wouldRecommend: boolean;
    submittedAt: string;
}

interface ApiResponse<T> {
    success: boolean;
    data?: T;
    message?: string;
    error?: string;
}

// ─── API Configuration ───────────────────────────────────────────

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

const API_ENDPOINTS = {
    GET_COMPLETED_BOOKINGS: `${API_BASE_URL}/bookings/completed`,
    SUBMIT_FEEDBACK: `${API_BASE_URL}/feedback`,
} as const;

// ─── Main Component ──────────────────────────────────────────────

export default function FeedbackPage() {
    // State Management
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [selectedBooking, setSelectedBooking] = useState<string>('');
    const [isLoadingBookings, setIsLoadingBookings] = useState<boolean>(true);
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const [submitted, setSubmitted] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    
    const [formData, setFormData] = useState<FeedbackFormData>({
        bookingId: '',
        vehicleRating: 0,
        serviceRating: 0,
        overallRating: 0,
        comments: '',
        wouldRecommend: null,
    });

    // ─── Data Fetching ───────────────────────────────────────────

    useEffect(() => {
        fetchCompletedBookings();
    }, []);

    const fetchCompletedBookings = async () => {
        setIsLoadingBookings(true);
        setError(null);

        try {
            const response = await fetch(API_ENDPOINTS.GET_COMPLETED_BOOKINGS, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    // Add authentication headers if needed
                    // 'Authorization': `Bearer ${token}`,
                },
                credentials: 'include', // Include cookies for session-based auth
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result: ApiResponse<Booking[]> = await response.json();

            if (result.success && result.data) {
                setBookings(result.data);
            } else {
                throw new Error(result.error || 'Failed to fetch bookings');
            }
        } catch (err) {
            console.error('Error fetching completed bookings:', err);
            setError('Unable to load your bookings. Please try again later.');
            
            // Fallback to sample data for development/testing
            if (process.env.NODE_ENV === 'development') {
                setBookings([
                    {
                        id: 'BK-2024-001',
                        vehicleModel: 'Toyota Vios 2023',
                        plateNumber: 'ABC-1234',
                        completedDate: '2024-02-08',
                    },
                    {
                        id: 'BK-2024-002',
                        vehicleModel: 'Honda City 2024',
                        plateNumber: 'DEF-5678',
                        completedDate: '2024-01-23',
                    },
                ]);
            }
        } finally {
            setIsLoadingBookings(false);
        }
    };

    // ─── Form Handlers ───────────────────────────────────────────

    const handleRatingClick = (
        category: 'vehicleRating' | 'serviceRating' | 'overallRating',
        rating: number
    ) => {
        setFormData(prev => ({ ...prev, [category]: rating }));
    };

    const validateForm = (): boolean => {
        if (!selectedBooking) {
            setError('Please select a booking to review');
            return false;
        }

        if (formData.vehicleRating === 0 || formData.serviceRating === 0 || formData.overallRating === 0) {
            setError('Please provide all ratings (1-5 stars)');
            return false;
        }

        if (formData.wouldRecommend === null) {
            setError('Please let us know if you would recommend us');
            return false;
        }

        return true;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        // Validate form
        if (!validateForm()) {
            return;
        }

        setIsSubmitting(true);

        try {
            const payload: FeedbackSubmissionPayload = {
                bookingId: selectedBooking,
                vehicleRating: formData.vehicleRating,
                serviceRating: formData.serviceRating,
                overallRating: formData.overallRating,
                comments: formData.comments.trim(),
                wouldRecommend: formData.wouldRecommend!,
                submittedAt: new Date().toISOString(),
            };

            const response = await fetch(API_ENDPOINTS.SUBMIT_FEEDBACK, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    // Add authentication headers if needed
                    // 'Authorization': `Bearer ${token}`,
                },
                credentials: 'include',
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result: ApiResponse<{ feedbackId: string }> = await response.json();

            if (result.success) {
                // Success - show thank you screen
                setSubmitted(true);

                // Reset form after 3 seconds
                setTimeout(() => {
                    resetForm();
                }, 3000);
            } else {
                throw new Error(result.error || 'Failed to submit feedback');
            }
        } catch (err) {
            console.error('Error submitting feedback:', err);
            setError('Failed to submit your feedback. Please try again.');
            
            // For development: simulate success
            if (process.env.NODE_ENV === 'development') {
                console.log('Feedback submitted (dev mode):', { ...formData, bookingId: selectedBooking });
                setSubmitted(true);
                setTimeout(() => {
                    resetForm();
                }, 3000);
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const resetForm = () => {
        setSubmitted(false);
        setSelectedBooking('');
        setFormData({
            bookingId: '',
            vehicleRating: 0,
            serviceRating: 0,
            overallRating: 0,
            comments: '',
            wouldRecommend: null,
        });
        setError(null);
    };

    // ─── Sub-Components ──────────────────────────────────────────

    const StarRating = ({
        rating,
        onRatingClick,
        label,
        disabled = false,
    }: {
        rating: number;
        onRatingClick: (rating: number) => void;
        label: string;
        disabled?: boolean;
    }) => {
        return (
            <div className="space-y-3">
                <label className="block text-sm font-bold text-gray-700">{label}</label>
                <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                        <button
                            key={star}
                            type="button"
                            onClick={() => !disabled && onRatingClick(star)}
                            disabled={disabled}
                            className={`transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/20 rounded-full p-1 ${
                                disabled ? 'cursor-not-allowed opacity-50' : 'hover:scale-110'
                            }`}
                        >
                            {star <= rating ? (
                                <FaStar className="w-8 h-8 text-yellow-400 drop-shadow-md" />
                            ) : (
                                <FaRegStar className={`w-8 h-8 ${disabled ? 'text-gray-300' : 'text-gray-300 hover:text-yellow-200'}`} />
                            )}
                        </button>
                    ))}
                    <span className="ml-3 text-sm font-medium text-gray-600 self-center">
                        {rating > 0 ? `${rating} / 5` : 'Not rated'}
                    </span>
                </div>
            </div>
        );
    };

    // ─── Render States ───────────────────────────────────────────

    // Loading State
    if (isLoadingBookings) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <div className="text-center space-y-4">
                    <FaSpinner className="w-12 h-12 text-primary animate-spin mx-auto" />
                    <p className="text-gray-600 font-medium">Loading your bookings...</p>
                </div>
            </div>
        );
    }

    // Success State
    if (submitted) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center animate-in fade-in zoom-in duration-500">
                <div className="text-center space-y-6 bg-white p-12 rounded-3xl shadow-xl border border-gray-100 max-w-md">
                    <div className="flex justify-center">
                        <div className="bg-green-100 p-6 rounded-full">
                            <FaCheckCircle className="w-16 h-16 text-green-600" />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <h2 className="text-3xl font-bold text-gray-900">Thank You!</h2>
                        <p className="text-gray-600">
                            Your feedback has been submitted successfully. We appreciate you taking the time to share your experience with us.
                        </p>
                    </div>
                    <div className="pt-4">
                        <div className="inline-flex items-center gap-2 text-sm text-gray-500">
                            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                            Redirecting...
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // ─── Main Render ─────────────────────────────────────────────

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header Section */}
            <div className="bg-gradient-to-br from-primary via-primary to-accent p-8 rounded-3xl shadow-lg text-white">
                <div className="flex items-center gap-4 mb-4">
                    <div className="p-3 bg-white/20 backdrop-blur-sm rounded-2xl">
                        <FaComments className="w-8 h-8" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold">Share Your Experience</h1>
                        <p className="text-white/90 mt-1">Your feedback helps us improve our service</p>
                    </div>
                </div>
            </div>

            {/* Error Alert */}
            {error && (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
                    <FaExclamationCircle className="w-5 h-5 text-red-600 mt-0.5 shrink-0" />
                    <div className="flex-1">
                        <h3 className="font-bold text-red-900 mb-1">Error</h3>
                        <p className="text-sm text-red-700">{error}</p>
                    </div>
                    <button
                        onClick={() => setError(null)}
                        className="text-red-600 hover:text-red-800 font-bold"
                    >
                        ✕
                    </button>
                </div>
            )}

            {/* No Bookings State */}
            {bookings.length === 0 && !isLoadingBookings && (
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-12 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                        <FaCar className="w-8 h-8 text-gray-400" />
                    </div>
                    <h2 className="text-xl font-bold text-gray-900 mb-2">No Completed Bookings</h2>
                    <p className="text-gray-600">
                        You don't have any completed bookings yet. Complete a rental to leave feedback!
                    </p>
                </div>
            )}

            {/* Main Feedback Form */}
            {bookings.length > 0 && (
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                        <h2 className="text-xl font-bold text-gray-900">Feedback Form</h2>
                        <p className="text-sm text-gray-600 mt-1">Please rate your recent booking experience</p>
                    </div>

                    <form onSubmit={handleSubmit} className="p-8 space-y-8">
                        {/* Select Booking */}
                        <div className="space-y-3">
                            <label className="block text-sm font-bold text-gray-700">
                                Select Booking to Review <span className="text-red-500">*</span>
                            </label>
                            <select
                                value={selectedBooking}
                                onChange={(e) => setSelectedBooking(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-200 bg-white text-gray-900 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                                required
                                disabled={isSubmitting}
                            >
                                <option value="">Choose a completed booking...</option>
                                {bookings.map((booking) => (
                                    <option key={booking.id} value={booking.id}>
                                        {booking.vehicleModel} ({booking.plateNumber}) - Completed on {booking.completedDate}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {selectedBooking && (
                            <div className="space-y-8 animate-in fade-in slide-in-from-top-2 duration-300">
                                {/* Rating Sections */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                    {/* Vehicle Condition Rating */}
                                    <div className="p-6 bg-gradient-to-br from-blue-50 to-white rounded-2xl border border-blue-100">
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className="p-2 bg-blue-100 rounded-xl">
                                                <FaCar className="w-5 h-5 text-blue-600" />
                                            </div>
                                            <h3 className="font-bold text-gray-900">Vehicle Condition</h3>
                                        </div>
                                        <StarRating
                                            rating={formData.vehicleRating}
                                            onRatingClick={(rating) => handleRatingClick('vehicleRating', rating)}
                                            label="How was the vehicle? *"
                                            disabled={isSubmitting}
                                        />
                                    </div>

                                    {/* Service Quality Rating */}
                                    <div className="p-6 bg-gradient-to-br from-purple-50 to-white rounded-2xl border border-purple-100">
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className="p-2 bg-purple-100 rounded-xl">
                                                <FaUser className="w-5 h-5 text-purple-600" />
                                            </div>
                                            <h3 className="font-bold text-gray-900">Service Quality</h3>
                                        </div>
                                        <StarRating
                                            rating={formData.serviceRating}
                                            onRatingClick={(rating) => handleRatingClick('serviceRating', rating)}
                                            label="How was our service? *"
                                            disabled={isSubmitting}
                                        />
                                    </div>

                                    {/* Overall Experience Rating */}
                                    <div className="p-6 bg-gradient-to-br from-amber-50 to-white rounded-2xl border border-amber-100">
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className="p-2 bg-amber-100 rounded-xl">
                                                <FaThumbsUp className="w-5 h-5 text-amber-600" />
                                            </div>
                                            <h3 className="font-bold text-gray-900">Overall Experience</h3>
                                        </div>
                                        <StarRating
                                            rating={formData.overallRating}
                                            onRatingClick={(rating) => handleRatingClick('overallRating', rating)}
                                            label="Overall rating *"
                                            disabled={isSubmitting}
                                        />
                                    </div>
                                </div>

                                {/* Would Recommend */}
                                <div className="space-y-3">
                                    <label className="block text-sm font-bold text-gray-700">
                                        Would you recommend Queens Rent a Car to others? <span className="text-red-500">*</span>
                                    </label>
                                    <div className="flex gap-4">
                                        <button
                                            type="button"
                                            onClick={() => setFormData(prev => ({ ...prev, wouldRecommend: true }))}
                                            disabled={isSubmitting}
                                            className={`flex-1 py-4 px-6 rounded-2xl border-2 font-bold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
                                                formData.wouldRecommend === true
                                                    ? 'bg-green-50 border-green-500 text-green-700 shadow-md scale-105'
                                                    : 'bg-white border-gray-200 text-gray-700 hover:border-green-300 hover:bg-green-50/50'
                                            }`}
                                        >
                                            <div className="flex items-center justify-center gap-2">
                                                <FaThumbsUp className="w-5 h-5" />
                                                <span>Yes, I would!</span>
                                            </div>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setFormData(prev => ({ ...prev, wouldRecommend: false }))}
                                            disabled={isSubmitting}
                                            className={`flex-1 py-4 px-6 rounded-2xl border-2 font-bold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
                                                formData.wouldRecommend === false
                                                    ? 'bg-red-50 border-red-500 text-red-700 shadow-md scale-105'
                                                    : 'bg-white border-gray-200 text-gray-700 hover:border-red-300 hover:bg-red-50/50'
                                            }`}
                                        >
                                            <div className="flex items-center justify-center gap-2">
                                                <FaThumbsUp className="w-5 h-5 rotate-180" />
                                                <span>Not really</span>
                                            </div>
                                        </button>
                                    </div>
                                </div>

                                {/* Comments */}
                                <div className="space-y-3">
                                    <label className="block text-sm font-bold text-gray-700">
                                        Additional Comments
                                        <span className="text-gray-400 font-normal ml-2">(Optional)</span>
                                    </label>
                                    <textarea
                                        value={formData.comments}
                                        onChange={(e) => setFormData(prev => ({ ...prev, comments: e.target.value }))}
                                        rows={5}
                                        placeholder="Tell us more about your experience... What did you like? What could we improve?"
                                        className="w-full px-4 py-3 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-200 resize-none bg-white text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
                                        disabled={isSubmitting}
                                        maxLength={1000}
                                    />
                                    <div className="flex justify-between items-center">
                                        <p className="text-xs text-gray-500">
                                            Your feedback is valuable and helps us serve you better
                                        </p>
                                        <p className="text-xs text-gray-400">
                                            {formData.comments.length}/1000
                                        </p>
                                    </div>
                                </div>

                                {/* Submit Button */}
                                <div className="flex justify-end pt-4">
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="px-8 py-4 bg-gradient-to-r from-primary to-accent text-white font-bold rounded-2xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 flex items-center gap-2"
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <FaSpinner className="w-5 h-5 animate-spin" />
                                                <span>Submitting...</span>
                                            </>
                                        ) : (
                                            <span>Submit Feedback</span>
                                        )}
                                    </button>
                                </div>
                            </div>
                        )}

                        {!selectedBooking && (
                            <div className="text-center py-12">
                                <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                                    <FaComments className="w-8 h-8 text-gray-400" />
                                </div>
                                <p className="text-gray-500 font-medium">
                                    Please select a booking above to start your review
                                </p>
                            </div>
                        )}
                    </form>
                </div>
            )}
        </div>
    );
}
