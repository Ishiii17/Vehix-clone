'use client';

import { useState, useMemo, useEffect } from 'react';
import { FaUser, FaEnvelope, FaPhone, FaMapMarkerAlt, FaCalendar, FaEdit, FaCar, FaTicketAlt, FaClipboardCheck, FaTimes, FaCheck, FaUpload, FaIdCard, FaFileAlt, FaChevronLeft, FaChevronRight, FaEye, FaEyeSlash, FaSearch, FaFilter, FaSpinner } from 'react-icons/fa';
import { supabase } from '../../lib/supabase';
import { useAuthState } from '../../contexts/AuthContext';

type VoucherItem = {
    code: string;
    discount: string;
    description: string;
    validUntil: string;
    used: boolean;
};

type InspectionHistoryItem = {
    date: string;
    vehicle: string;
    bookingId: string;
    status: string;
    notes: string;
};


// ─── Status Styles ───────────────────────────────────────────

const STATUS_STYLES: Record<string, string> = {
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

const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
};

const validateEmail = (email: string) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
};

const validatePhone = (phone: string) => {
    const regex = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/;
    return regex.test(phone.replace(/\s/g, ''));
};

const calculatePasswordStrength = (password: string): { strength: number; label: string; color: string } => {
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

// ─── Component ───────────────────────────────────────────────

// ─── Booking History Type ─────────────────────────────────────
type BookingHistoryItem = {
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

// ─── Document Type ────────────────────────────────────────────
type DocumentItem = {
    type: string;
    name: string;
    status: string;
    uploadedDate: string;
    expiryDate: string | null;
    fileUrl: string | null;
};

export default function CustomerProfilePage() {
    const { user } = useAuthState();
    const [toast, setToast] = useState<{ show: boolean; message: string; type: 'success' | 'error' }>({ show: false, message: '', type: 'success' });
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [bookingDetailsModal, setBookingDetailsModal] = useState<BookingHistoryItem | null>(null);
    const [documentViewModal, setDocumentViewModal] = useState<DocumentItem | null>(null);
    const [documentUploading, setDocumentUploading] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [showPassword, setShowPassword] = useState(false);
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [avatarLoading, setAvatarLoading] = useState(false);

    // Profile data from Supabase
    const [profileData, setProfileData] = useState({ name: '', email: '', phone: '', address: '', memberSince: '', avatar: null as null });
    const [bookingHistory, setBookingHistory] = useState<BookingHistoryItem[]>([]);
    const [documents, setDocuments] = useState<DocumentItem[]>([]);
    const [availableVouchers, setAvailableVouchers] = useState<VoucherItem[]>([]);
    const [inspectionHistory, setInspectionHistory] = useState<InspectionHistoryItem[]>([]);

    // Form state — declared before useEffect so setFormData is accessible inside it
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        address: '',
        password: '',
    });
    const [formErrors, setFormErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        if (!user?.id) return;
        type UserRow = { phone_number: string | null; created_at: string | null };
        type CarJoin = { brand: string; model: string; plate_number: string };
        type ResRow = { reservation_id: string; car_id: string | null; reference_code: string | null; rental_price: number | null; status: string | null; start_date: string | null; end_date: string | null; pickup_location: string | null; car: CarJoin | CarJoin[] | null };
        type DocRow = { document_id: string; document_type: string | null; status: string | null; uploaded_at: string | null };

        async function fetchProfile() {
            const { data: userRow } = await supabase
                .from('users')
                .select('phone_number, created_at')
                .eq('user_id', user!.id)
                .single();

            const row = userRow as UserRow | null;
            const pd = {
                name: user!.name || user!.email || '',
                email: user!.email || '',
                phone: row?.phone_number ?? '',
                address: '',
                memberSince: row?.created_at
                    ? new Date(row.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long' })
                    : '',
                avatar: null,
            };
            setProfileData(pd);
            setFormData(prev => ({ ...prev, name: pd.name, email: pd.email, phone: pd.phone, address: pd.address }));

            const { data: reservations } = await supabase
                .from('reservations')
                .select('reservation_id, car_id, reference_code, rental_price, status, start_date, end_date, pickup_location, car(brand, model, plate_number)')
                .eq('user_id', user!.id)
                .order('created_at', { ascending: false });

            // Build car_id → reference_code map for inspection lookup
            const carIdToRef = new Map<string, string>();
            (reservations ?? []).forEach((r) => {
                const res = r as ResRow;
                if (res.car_id) carIdToRef.set(res.car_id, res.reference_code ?? res.reservation_id);
            });

            setBookingHistory((reservations ?? []).map((r) => {
                const res = r as ResRow;
                const car = Array.isArray(res.car) ? res.car[0] ?? null : res.car;
                return {
                    id: res.reference_code ?? res.reservation_id,
                    vehicle: car ? `${car.brand} ${car.model}` : 'Vehicle',
                    plateNumber: car?.plate_number ?? '',
                    startDate: res.start_date ?? '',
                    endDate: res.end_date ?? '',
                    amount: Number(res.rental_price ?? 0),
                    status: res.status ?? 'pending',
                    pickupLocation: res.pickup_location ?? '',
                    returnLocation: '',
                };
            }));

            // Fetch vouchers assigned to this user
            const { data: voucherData } = await supabase
                .from('vouchers')
                .select('voucher_id, discount_type, discount_value, valid_until, times_used, max_uses, status')
                .eq('user_id', user!.id);

            setAvailableVouchers((voucherData ?? []).map((v: Record<string, unknown>) => {
                const discountType = String(v.discount_type ?? '');
                const discountValue = Number(v.discount_value ?? 0);
                const isUsed = String(v.status ?? '') === 'used' || Number(v.times_used ?? 0) >= Number(v.max_uses ?? 1);
                return {
                    code: String(v.voucher_id ?? '').slice(-8).toUpperCase(),
                    discount: discountType === 'percentage' ? `${discountValue}%` : `₱${discountValue.toLocaleString()}`,
                    description: discountType === 'percentage' ? `${discountValue}% off your rental` : `₱${discountValue.toLocaleString()} discount`,
                    validUntil: String(v.valid_until ?? ''),
                    used: isUsed,
                };
            }));

            // Fetch inspections for cars the user has rented
            const carIds = Array.from(carIdToRef.keys());
            if (carIds.length > 0) {
                type InspRow = { status: string | null; comments: string | null; car_id: string | null; car: { brand: string | null; model: string | null } | { brand: string | null; model: string | null }[] | null };
                const { data: inspData } = await supabase
                    .from('inspection')
                    .select('status, comments, car_id, car(brand, model)')
                    .in('car_id', carIds);

                setInspectionHistory((inspData ?? []).map((i: Record<string, unknown>) => {
                    const insp = i as InspRow;
                    const car = Array.isArray(insp.car) ? insp.car[0] : insp.car;
                    const carId = String(insp.car_id ?? '');
                    return {
                        date: '',
                        vehicle: car ? `${car.brand ?? ''} ${car.model ?? ''}`.trim() : '',
                        bookingId: carIdToRef.get(carId) ?? '',
                        status: String(insp.status ?? 'pending').toLowerCase(),
                        notes: String(insp.comments ?? ''),
                    };
                }));
            }

            const { data: docs } = await supabase
                .from('documents')
                .select('document_id, document_type, status, uploaded_at')
                .eq('user_id', user!.id);

            setDocuments((docs ?? []).map((d) => {
                const doc = d as DocRow;
                const docType = doc.document_type ?? '';
                return {
                    type: docType,
                    name: docType.replace(/_/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase()),
                    status: doc.status ?? 'pending',
                    uploadedDate: doc.uploaded_at ? doc.uploaded_at.slice(0, 10) : '',
                    expiryDate: null,
                    fileUrl: null,
                };
            }));
        }
        fetchProfile();
    }, [user]);

    const itemsPerPage = 5;



    // Filtered and paginated bookings
    const filteredBookings = useMemo(() => {
        return bookingHistory.filter(booking => {
            const matchesStatus = statusFilter === 'all' || booking.status === statusFilter;
            const matchesSearch = searchQuery === '' ||
                booking.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                booking.vehicle.toLowerCase().includes(searchQuery.toLowerCase());
            return matchesStatus && matchesSearch;
        });
    }, [statusFilter, searchQuery, bookingHistory]);

    const totalPages = Math.ceil(filteredBookings.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedBookings = filteredBookings.slice(startIndex, startIndex + itemsPerPage);

    // Password strength
    const passwordStrength = useMemo(() => {
        if (!formData.password) return null;
        return calculatePasswordStrength(formData.password);
    }, [formData.password]);

    const copyToClipboard = (code: string) => {
        navigator.clipboard.writeText(code);
        showToastMessage('Voucher code copied to clipboard!', 'success');
    };

    const showToastMessage = (message: string, type: 'success' | 'error' = 'success') => {
        setToast({ show: true, message, type });
        setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000);
    };

    const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setAvatarLoading(true);
            // Simulate upload delay
            await new Promise(resolve => setTimeout(resolve, 1500));
            setAvatarLoading(false);
            showToastMessage('Avatar uploaded successfully!', 'success');
        }
    };

    const validateForm = () => {
        const errors: Record<string, string> = {};
        
        if (!formData.name.trim()) errors.name = 'Name is required';
        if (!validateEmail(formData.email)) errors.email = 'Invalid email format';
        if (!validatePhone(formData.phone)) errors.phone = 'Invalid phone number';
        if (!formData.address.trim()) errors.address = 'Address is required';
        if (formData.password && formData.password.length < 8) {
            errors.password = 'Password must be at least 8 characters';
        }

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSaveProfile = async () => {
        if (!validateForm()) {
            showToastMessage('Please fix validation errors', 'error');
            return;
        }

        setLoading(true);
        // Simulate save delay
        await new Promise(resolve => setTimeout(resolve, 1500));
        setLoading(false);
        showToastMessage('Profile updated successfully!', 'success');
        setEditModalOpen(false);
    };

    const handleDocumentUpload = async (docType: string, e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !user?.id) return;
        setDocumentUploading(docType);
        try {
            const ext = file.name.split('.').pop() ?? 'jpg';
            const filePath = `${user.id}/${docType}_${Date.now()}.${ext}`;

            const { error: uploadError } = await supabase.storage
                .from('documents')
                .upload(filePath, file, { upsert: true });
            if (uploadError) throw uploadError;

            const { data: urlData } = supabase.storage
                .from('documents')
                .getPublicUrl(filePath);

            const { error: dbError } = await supabase.from('documents').insert({
                user_id: user.id,
                document_type: docType,
                image_url: urlData.publicUrl,
            });
            if (dbError) throw dbError;

            // Refresh documents list
            const { data: docs } = await supabase
                .from('documents')
                .select('document_id, document_type, image_url, timestamp')
                .eq('user_id', user.id);
            if (docs) {
                setDocuments(docs.map((d: Record<string, unknown>) => ({
                    type: String(d.document_type ?? ''),
                    name: String(d.document_type ?? '').replace(/_/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase()),
                    status: 'uploaded',
                    uploadedDate: d.timestamp ? String(d.timestamp).slice(0, 10) : '',
                    expiryDate: null,
                    fileUrl: String(d.image_url ?? ''),
                })));
            }
            const label = docType.replace(/_/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase());
            showToastMessage(`${label} uploaded successfully!`, 'success');
        } catch (err: unknown) {
            console.error('Document upload error:', err);
            showToastMessage('Failed to upload document. Please try again.', 'error');
        } finally {
            setDocumentUploading(null);
            e.target.value = '';
        }
    };

    const handleViewDocument = (doc: DocumentItem) => {
        setDocumentViewModal(doc);
    };

    const handleRemoveDocument = async () => {
        if (!documentViewModal || !user?.id) return;
        if (!confirm('Are you sure you want to remove this document?')) return;
        try {
            // Find the document record to get the file path
            const { data: docRow } = await supabase
                .from('documents')
                .select('document_id, image_url')
                .eq('user_id', user.id)
                .eq('document_type', documentViewModal.type)
                .limit(1)
                .single();

            if (docRow) {
                // Remove from storage if URL contains the bucket path
                const url = String((docRow as Record<string, unknown>).image_url ?? '');
                const pathMatch = url.match(/\/documents\/(.+)$/);
                if (pathMatch) {
                    await supabase.storage.from('documents').remove([pathMatch[1]]);
                }
                // Remove from DB
                await supabase.from('documents').delete().eq('document_id', (docRow as Record<string, unknown>).document_id);
            }

            setDocuments(prev => prev.filter(d => d.type !== documentViewModal.type));
            showToastMessage('Document removed successfully!', 'success');
            setDocumentViewModal(null);
        } catch (err) {
            console.error('Remove document error:', err);
            showToastMessage('Failed to remove document.', 'error');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-2 relative">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">

                {/* Toast Notification */}
                {toast.show && (
                    <div className={`fixed top-4 right-4 z-50 ${toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'} text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 animate-slide-in`}>
                        <FaCheck className="w-5 h-5" />
                        <span className="font-semibold">{toast.message}</span>
                    </div>
                )}



                {/* Personal Information */}
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-bold text-gray-900">Personal Information</h2>
                        <button 
                            onClick={() => setEditModalOpen(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-xl hover:bg-primary/90 transition-colors text-sm font-semibold"
                        >
                            <FaEdit className="w-4 h-4" />
                            Edit Profile
                        </button>
                    </div>

                    <div className="flex items-start gap-8">
                        {/* Avatar */}
                        <div className="shrink-0">
                            <div className="relative group">
                                <div className="w-32 h-32 bg-gradient-to-br from-primary/20 to-primary/5 rounded-2xl flex items-center justify-center border-2 border-primary/20">
                                    {avatarLoading ? (
                                        <FaSpinner className="w-8 h-8 text-primary animate-spin" />
                                    ) : (
                                        <FaUser className="w-16 h-16 text-primary/40" />
                                    )}
                                </div>
                                {!avatarLoading && (
                                    <label className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                                        <input 
                                            type="file" 
                                            accept="image/*" 
                                            className="hidden" 
                                            onChange={handleAvatarUpload}
                                        />
                                        <FaUpload className="w-6 h-6 text-white" />
                                    </label>
                                )}
                            </div>
                            <p className="text-xs text-gray-400 text-center mt-2">Member since {profileData.memberSince}</p>
                        </div>

                        {/* Info Grid */}
                        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Full Name</label>
                                <div className="flex items-center gap-3 text-gray-900">
                                    <FaUser className="w-4 h-4 text-gray-400" />
                                    <span className="font-semibold">{profileData.name}</span>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Email Address</label>
                                <div className="flex items-center gap-3 text-gray-900">
                                    <FaEnvelope className="w-4 h-4 text-gray-400" />
                                    <span className="font-semibold">{profileData.email}</span>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Phone Number</label>
                                <div className="flex items-center gap-3 text-gray-900">
                                    <FaPhone className="w-4 h-4 text-gray-400" />
                                    <span className="font-semibold">{profileData.phone}</span>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Address</label>
                                <div className="flex items-center gap-3 text-gray-900">
                                    <FaMapMarkerAlt className="w-4 h-4 text-gray-400" />
                                    <span className="font-semibold">{profileData.address}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Documents Section */}
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="px-8 py-6 border-b border-gray-100">
                        <div className="flex items-center gap-3">
                            <div className="p-3 bg-indigo-50 rounded-xl">
                                <FaIdCard className="w-5 h-5 text-indigo-600" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-gray-900">Documents & Verification</h2>
                                <p className="text-xs text-gray-500 mt-0.5">Upload and manage your identification documents</p>
                            </div>
                        </div>
                    </div>
                    <div className="p-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {documents.map((doc, idx) => (
                                <div key={idx} className="border-2 border-gray-200 rounded-2xl p-6 hover:border-primary/50 transition-all">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="p-3 bg-gray-100 rounded-xl">
                                                <FaFileAlt className="w-6 h-6 text-gray-600" />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-gray-900">{doc.name}</h3>
                                                <p className="text-xs text-gray-500">
                                                    {doc.uploadedDate ? `Uploaded: ${formatDate(doc.uploadedDate)}` : 'Not uploaded'}
                                                </p>
                                            </div>
                                        </div>
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase border ${STATUS_STYLES[doc.status]}`}>
                                            {doc.status}
                                        </span>
                                    </div>
                                    <div className="flex gap-2">
                                        <button 
                                            onClick={() => handleViewDocument(doc)}
                                            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-semibold flex items-center justify-center gap-2"
                                        >
                                            <FaEye className="w-4 h-4" />
                                            View
                                        </button>
                                        <label className="flex-1">
                                            <input
                                                type="file"
                                                accept="image/*,.pdf"
                                                className="hidden"
                                                onChange={(e) => handleDocumentUpload(doc.type, e)}
                                                disabled={documentUploading === doc.type}
                                            />
                                            <div className={`px-4 py-2 ${documentUploading === doc.type ? 'bg-primary/70' : 'bg-primary'} text-white rounded-lg hover:bg-primary/90 transition-colors text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer`}>
                                                {documentUploading === doc.type ? (
                                                    <>
                                                        <FaSpinner className="w-4 h-4 animate-spin" />
                                                        Uploading...
                                                    </>
                                                ) : (
                                                    <>
                                                        <FaUpload className="w-4 h-4" />
                                                        Upload
                                                    </>
                                                )}
                                            </div>
                                        </label>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Booking History */}
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="px-8 py-6 border-b border-gray-100">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-3 bg-blue-50 rounded-xl">
                                    <FaCar className="w-5 h-5 text-blue-600" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-gray-900">Booking History</h2>
                                    <p className="text-xs text-gray-500 mt-0.5">Your past and current rentals</p>
                                </div>
                            </div>
                            {/* Filters */}
                            <div className="flex items-center gap-3">
                                <div className="relative">
                                    <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="Search by ID or vehicle..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-transparent w-64"
                                    />
                                </div>
                                <div className="relative">
                                    <FaFilter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                    <select
                                        value={statusFilter}
                                        onChange={(e) => setStatusFilter(e.target.value)}
                                        className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-transparent appearance-none bg-white cursor-pointer"
                                    >
                                        <option value="all">All Status</option>
                                        <option value="active">Active</option>
                                        <option value="completed">Completed</option>
                                        <option value="cancelled">Cancelled</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    {filteredBookings.length > 0 ? (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Booking ID</th>
                                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Vehicle</th>
                                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Start Date</th>
                                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">End Date</th>
                                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Amount</th>
                                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {paginatedBookings.map((booking) => (
                                            <tr key={booking.id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">{booking.id}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{booking.vehicle}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{formatDate(booking.startDate)}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{formatDate(booking.endDate)}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">₱{booking.amount.toLocaleString()}</td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase border ${STATUS_STYLES[booking.status] || ''}`}>
                                                        {booking.status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <button 
                                                        onClick={() => setBookingDetailsModal(booking)}
                                                        className="text-primary hover:text-primary/80 font-semibold text-sm flex items-center gap-1"
                                                    >
                                                        <FaEye className="w-4 h-4" />
                                                        View
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            <div className="px-8 py-4 border-t border-gray-100 flex items-center justify-between">
                                <p className="text-sm text-gray-600">
                                    Showing {startIndex + 1}-{Math.min(startIndex + itemsPerPage, filteredBookings.length)} of {filteredBookings.length} bookings
                                </p>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                        disabled={currentPage === 1}
                                        className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                                    >
                                        <FaChevronLeft className="w-3 h-3" />
                                        Previous
                                    </button>
                                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                                        <button
                                            key={page}
                                            onClick={() => setCurrentPage(page)}
                                            className={`w-10 h-10 rounded-lg font-semibold transition-colors ${
                                                currentPage === page
                                                    ? 'bg-primary text-white'
                                                    : 'border border-gray-300 hover:bg-gray-50'
                                            }`}
                                        >
                                            {page}
                                        </button>
                                    ))}
                                    <button
                                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                        disabled={currentPage === totalPages}
                                        className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                                    >
                                        Next
                                        <FaChevronRight className="w-3 h-3" />
                                    </button>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="p-12 text-center text-gray-400">
                            <FaCar className="w-16 h-16 mx-auto mb-4 opacity-30" />
                            <p className="text-lg font-semibold">No bookings found</p>
                            <p className="text-sm">Try adjusting your filters</p>
                        </div>
                    )}
                </div>

                {/* Vouchers and Inspections Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    
                    {/* Available Vouchers */}
                    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="px-8 py-6 border-b border-gray-100">
                            <div className="flex items-center gap-3">
                                <div className="p-3 bg-emerald-50 rounded-xl">
                                    <FaTicketAlt className="w-5 h-5 text-emerald-600" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-gray-900">Available Vouchers</h2>
                                    <p className="text-xs text-gray-500 mt-0.5">{availableVouchers.length} vouchers ready to use</p>
                                </div>
                            </div>
                        </div>
                        <div className="p-6 space-y-4">
                            {availableVouchers.length > 0 ? (
                                availableVouchers.map((voucher, idx) => (
                                    <div key={idx} className="border border-gray-200 rounded-2xl p-4 hover:border-primary/50 hover:bg-primary/5 transition-all">
                                        <div className="flex items-start justify-between mb-2">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="font-mono text-lg font-bold text-primary">{voucher.code}</span>
                                                    <button
                                                        onClick={() => copyToClipboard(voucher.code)}
                                                        className="text-xs px-2 py-1 bg-primary/10 text-primary hover:bg-primary/20 rounded transition-colors font-semibold"
                                                    >
                                                        Copy
                                                    </button>
                                                </div>
                                                <p className="text-sm text-gray-600">{voucher.description}</p>
                                            </div>
                                            <div className="shrink-0 px-3 py-1 bg-emerald-100 text-emerald-700 rounded-lg font-bold text-sm">
                                                {voucher.discount}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1 text-xs text-gray-500 mt-2">
                                            <FaCalendar className="w-3 h-3" />
                                            <span>Valid until {formatDate(voucher.validUntil)}</span>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-8 text-gray-400">
                                    <FaTicketAlt className="w-12 h-12 mx-auto mb-3 opacity-30" />
                                    <p className="text-sm">No vouchers available</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Inspection History */}
                    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="px-8 py-6 border-b border-gray-100">
                            <div className="flex items-center gap-3">
                                <div className="p-3 bg-purple-50 rounded-xl">
                                    <FaClipboardCheck className="w-5 h-5 text-purple-600" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-gray-900">Inspection History</h2>
                                    <p className="text-xs text-gray-500 mt-0.5">Vehicle return inspections</p>
                                </div>
                            </div>
                        </div>
                        <div className="p-6 space-y-4 max-h-[500px] overflow-y-auto">
                            {inspectionHistory.length > 0 ? (
                                inspectionHistory.map((inspection, idx) => (
                                    <div key={idx} className="border border-gray-200 rounded-2xl p-4 hover:border-purple/50 hover:bg-purple-50/30 transition-all">
                                        <div className="flex items-start justify-between mb-2">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="font-semibold text-gray-900">{inspection.vehicle}</span>
                                                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold uppercase border ${STATUS_STYLES[inspection.status] || ''}`}>
                                                        {inspection.status}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-gray-500 mb-2">{inspection.bookingId} • {formatDate(inspection.date)}</p>
                                                <p className="text-sm text-gray-600">{inspection.notes}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-8 text-gray-400">
                                    <FaClipboardCheck className="w-12 h-12 mx-auto mb-3 opacity-30" />
                                    <p className="text-sm">No inspection records</p>
                                </div>
                            )}
                        </div>
                    </div>

                </div>
            </div>

            {/* Edit Profile Modal */}
            {editModalOpen && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 bg-white border-b border-gray-200 px-8 py-6 flex items-center justify-between">
                            <h2 className="text-2xl font-bold text-gray-900">Edit Profile</h2>
                            <button onClick={() => setEditModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                                <FaTimes className="w-6 h-6" />
                            </button>
                        </div>
                        <div className="p-8 space-y-6">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                                <input 
                                    type="text" 
                                    value={formData.name}
                                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                                    className={`w-full px-4 py-3 border ${formErrors.name ? 'border-red-500' : 'border-gray-300'} rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent`}
                                />
                                {formErrors.name && <p className="text-red-500 text-xs mt-1">{formErrors.name}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
                                <input 
                                    type="email" 
                                    value={formData.email}
                                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                                    className={`w-full px-4 py-3 border ${formErrors.email ? 'border-red-500' : 'border-gray-300'} rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent`}
                                />
                                {formErrors.email && <p className="text-red-500 text-xs mt-1">{formErrors.email}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number</label>
                                <input 
                                    type="tel" 
                                    value={formData.phone}
                                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                    className={`w-full px-4 py-3 border ${formErrors.phone ? 'border-red-500' : 'border-gray-300'} rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent`}
                                />
                                {formErrors.phone && <p className="text-red-500 text-xs mt-1">{formErrors.phone}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Address</label>
                                <textarea 
                                    value={formData.address}
                                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                                    rows={3} 
                                    className={`w-full px-4 py-3 border ${formErrors.address ? 'border-red-500' : 'border-gray-300'} rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent`}
                                />
                                {formErrors.address && <p className="text-red-500 text-xs mt-1">{formErrors.address}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
                                <div className="relative">
                                    <input 
                                        type={showPassword ? 'text' : 'password'}
                                        value={formData.password}
                                        onChange={(e) => setFormData({...formData, password: e.target.value})}
                                        placeholder="Leave blank to keep current"
                                        className={`w-full px-4 py-3 pr-12 border ${formErrors.password ? 'border-red-500' : 'border-gray-300'} rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent`}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                                    >
                                        {showPassword ? <FaEyeSlash className="w-5 h-5" /> : <FaEye className="w-5 h-5" />}
                                    </button>
                                </div>
                                {formErrors.password && <p className="text-red-500 text-xs mt-1">{formErrors.password}</p>}
                                
                                {/* Password Strength Indicator */}
                                {passwordStrength && (
                                    <div className="mt-3">
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="text-xs font-semibold text-gray-600">Password Strength:</span>
                                            <span className={`text-xs font-bold ${passwordStrength.label === 'Weak' ? 'text-red-600' : passwordStrength.label === 'Medium' ? 'text-yellow-600' : 'text-green-600'}`}>
                                                {passwordStrength.label}
                                            </span>
                                        </div>
                                        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                                            <div 
                                                className={`h-full ${passwordStrength.color} transition-all duration-300`}
                                                style={{ width: `${passwordStrength.strength}%` }}
                                            ></div>
                                        </div>
                                        <p className="text-xs text-gray-500 mt-2">
                                            Requirements: At least 8 characters, uppercase, lowercase, number, special character
                                        </p>
                                    </div>
                                )}
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button 
                                    onClick={() => setEditModalOpen(false)} 
                                    className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-semibold"
                                    disabled={loading}
                                >
                                    Cancel
                                </button>
                                <button 
                                    onClick={handleSaveProfile}
                                    disabled={loading}
                                    className="flex-1 px-6 py-3 bg-primary text-white rounded-xl hover:bg-primary/90 transition-colors font-semibold flex items-center justify-center gap-2"
                                >
                                    {loading ? (
                                        <>
                                            <FaSpinner className="w-4 h-4 animate-spin" />
                                            Saving...
                                        </>
                                    ) : (
                                        'Save Changes'
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Booking Details Modal */}
            {bookingDetailsModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full">
                        <div className="border-b border-gray-200 px-8 py-6 flex items-center justify-between">
                            <h2 className="text-2xl font-bold text-gray-900">Booking Details</h2>
                            <button onClick={() => setBookingDetailsModal(null)} className="text-gray-400 hover:text-gray-600 transition-colors">
                                <FaTimes className="w-6 h-6" />
                            </button>
                        </div>
                        <div className="p-8 space-y-6">
                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Booking ID</label>
                                    <p className="text-lg font-bold text-gray-900 mt-1">{bookingDetailsModal.id}</p>
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</label>
                                    <p className="mt-1">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase border ${STATUS_STYLES[bookingDetailsModal.status]}`}>
                                            {bookingDetailsModal.status}
                                        </span>
                                    </p>
                                </div>
                                <div className="col-span-2">
                                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Vehicle</label>
                                    <p className="text-lg font-bold text-gray-900 mt-1">{bookingDetailsModal.vehicle}</p>
                                    <p className="text-sm text-gray-500">Plate: {bookingDetailsModal.plateNumber}</p>
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Start Date</label>
                                    <p className="text-gray-900 font-semibold mt-1">{formatDate(bookingDetailsModal.startDate)}</p>
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">End Date</label>
                                    <p className="text-gray-900 font-semibold mt-1">{formatDate(bookingDetailsModal.endDate)}</p>
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Pickup Location</label>
                                    <p className="text-gray-900 font-semibold mt-1">{bookingDetailsModal.pickupLocation}</p>
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Return Location</label>
                                    <p className="text-gray-900 font-semibold mt-1">{bookingDetailsModal.returnLocation}</p>
                                </div>
                                <div className="col-span-2 pt-4 border-t border-gray-200">
                                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Amount</label>
                                    <p className="text-3xl font-bold text-primary mt-1">₱{bookingDetailsModal.amount.toLocaleString()}</p>
                                </div>
                            </div>
                            <button onClick={() => setBookingDetailsModal(null)} className="w-full px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors font-semibold">
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Document View Modal */}
            {documentViewModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full">
                        <div className="border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                            <h2 className="text-xl font-bold text-gray-900">{documentViewModal.name}</h2>
                            <button onClick={() => setDocumentViewModal(null)} className="text-gray-400 hover:text-gray-600 transition-colors">
                                <FaTimes className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            {/* Document Preview */}
                            <div className="flex items-center justify-center bg-gray-50 rounded-2xl p-8 border-2 border-dashed border-gray-200">
                                {documentViewModal.fileUrl ? (
                                    <img 
                                        src={documentViewModal.fileUrl} 
                                        alt={documentViewModal.name}
                                        className="max-h-64 rounded-lg object-contain"
                                    />
                                ) : (
                                    <div className="text-center">
                                        <FaFileAlt className="w-16 h-16 text-gray-300 mx-auto mb-2" />
                                        <p className="text-sm text-gray-400">No preview available</p>
                                    </div>
                                )}
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-sm text-gray-500">Status</span>
                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase border ${STATUS_STYLES[documentViewModal.status]}`}>
                                    {documentViewModal.status}
                                </span>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-sm text-gray-500">Document ID</span>
                                <span className="text-sm font-semibold text-gray-900">{documentViewModal.type.toUpperCase()}</span>
                            </div>

                            {documentViewModal.uploadedDate && (
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-500">Uploaded</span>
                                    <span className="text-sm font-semibold text-gray-900">{formatDate(documentViewModal.uploadedDate)}</span>
                                </div>
                            )}

                            <div className="flex gap-2 pt-2">
                                <button onClick={() => setDocumentViewModal(null)} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-semibold">
                                    Close
                                </button>
                                <button 
                                    onClick={() => handleRemoveDocument()}
                                    className="flex-1 px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors text-sm font-semibold"
                                >
                                    Remove
                                </button>
                                <label className="flex-1">
                                    <input
                                        type="file"
                                        accept="image/*,.pdf"
                                        className="hidden"
                                        onChange={(e) => {
                                            handleDocumentUpload(documentViewModal.type, e);
                                            setDocumentViewModal(null);
                                        }}
                                    />
                                    <div className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm font-semibold text-center cursor-pointer">
                                        Replace
                                    </div>
                                </label>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <style jsx>{`
                @keyframes slide-in {
                    from {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                    to {
                        transform: translateX(0);
                        opacity: 1;
                    }
                }
                .animate-slide-in {
                    animation: slide-in 0.3s ease-out;
                }
            `}</style>
        </div>
    );
}
