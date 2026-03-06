'use client';

import { useState, useEffect } from 'react';
import { FaChevronLeft, FaChevronRight, FaCalendarDay, FaClock, FaCar, FaUser, FaTimes, FaEdit, FaTrash } from 'react-icons/fa';
import RoleGuard from '../../components/dashboard/RoleGuard';
import { supabase } from '../../lib/supabase';

type EventType = 'pickup' | 'return' | 'maintenance' | 'inspection';

interface CalendarEvent {
    id: string;
    title: string;
    date: Date;
    type: EventType;
    car: string;
    time: string; // Display time string
    startHour: number; // 24-hour format (e.g., 9.5 for 9:30 AM)
    duration: number; // Duration in hours
    customerName?: string;
    vehicleImage?: string;
    location?: string;
}


const EVENT_STYLES: Record<EventType, { bg: string, text: string, border: string, dot: string }> = {
    pickup: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200', dot: 'bg-green-500' },
    return: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', dot: 'bg-blue-500' },
    maintenance: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200', dot: 'bg-red-500' },
    inspection: { bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-200', dot: 'bg-yellow-500' }
};

const LEGEND_ITEMS = [
    { label: 'Vehicle Pickup', color: 'bg-green-500', type: 'pickup' },
    { label: 'Vehicle Return', color: 'bg-blue-500', type: 'return' },
    { label: 'Maintenance', color: 'bg-red-500', type: 'maintenance' },
    { label: 'Inspection', color: 'bg-yellow-500', type: 'inspection' },
];

export default function CalendarPage() {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isAddMode, setIsAddMode] = useState(false);
    const [editingEventId, setEditingEventId] = useState<string | null>(null);
    const [events, setEvents] = useState<CalendarEvent[]>([]);

    useEffect(() => {
        async function fetchEvents() {
            const { data, error } = await supabase
                .from('reservations')
                .select(`
                    reservation_id,
                    start_date,
                    end_date,
                    start_time,
                    end_time,
                    pickup_location,
                    users ( first_name, last_name ),
                    car ( brand, model )
                `);
            if (error) {
                console.error('fetchCalendarEvents error:', error.message);
                return;
            }
            if (!data) return;

            const parseHour = (timeStr: string | null): number => {
                if (!timeStr) return 9;
                const [h, m] = timeStr.split(':').map(Number);
                return h + (m || 0) / 60;
            };

            interface CalendarReservationRow {
                reservation_id: string;
                start_date: string | null;
                end_date: string | null;
                start_time: string | null;
                end_time: string | null;
                pickup_location: string | null;
                users: { first_name: string | null; last_name: string | null } | null;
                car: { brand: string; model: string } | null;
            }
            const mapped: CalendarEvent[] = [];
            (data as unknown as CalendarReservationRow[]).forEach(r => {
                const carName = r.car ? `${r.car.brand} ${r.car.model}` : 'Vehicle';
                const customerName = r.users
                    ? `${r.users.first_name ?? ''} ${r.users.last_name ?? ''}`.trim()
                    : 'Customer';
                if (r.start_date) {
                    mapped.push({
                        id: `pickup-${r.reservation_id}`,
                        title: `${carName} Pickup`,
                        date: new Date(r.start_date),
                        type: 'pickup',
                        car: carName,
                        time: r.start_time ?? '09:00 AM',
                        startHour: parseHour(r.start_time),
                        duration: 1,
                        customerName,
                        location: r.pickup_location ?? '',
                    });
                }
                if (r.end_date) {
                    mapped.push({
                        id: `return-${r.reservation_id}`,
                        title: `${carName} Return`,
                        date: new Date(r.end_date),
                        type: 'return',
                        car: carName,
                        time: r.end_time ?? '05:00 PM',
                        startHour: parseHour(r.end_time),
                        duration: 1,
                        customerName,
                        location: r.pickup_location ?? '',
                    });
                }
            });
            setEvents(mapped);
        }
        fetchEvents();
    }, []);

    // Form state
    const [formData, setFormData] = useState({
        vehicle: '',
        customer: '',
        type: 'pickup' as EventType,
        time: '',
        notes: ''
    });

    const getDaysInMonth = (date: Date) => {
        return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    };

    const getFirstDayOfMonth = (date: Date) => {
        return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
    };

    const prevMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    };

    const nextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    };

    const goToToday = () => {
        const today = new Date();
        setCurrentDate(today);
        setSelectedDate(today);
        // Optional: Open modal for today if needed, but usually just navigation
    };

    const handleDateClick = (date: Date) => {
        setSelectedDate(date);
        setIsModalOpen(true);
        setIsAddMode(false); // Reset add mode when opening
    };

    // Modal Navigation
    const prevDay = () => {
        const newDate = new Date(selectedDate);
        newDate.setDate(selectedDate.getDate() - 1);
        setSelectedDate(newDate);
        // Sync current month if needed
        if (newDate.getMonth() !== currentDate.getMonth()) {
            setCurrentDate(new Date(newDate.getFullYear(), newDate.getMonth(), 1));
        }
    };

    const nextDay = () => {
        const newDate = new Date(selectedDate);
        newDate.setDate(selectedDate.getDate() + 1);
        setSelectedDate(newDate);
        // Sync current month if needed
        if (newDate.getMonth() !== currentDate.getMonth()) {
            setCurrentDate(new Date(newDate.getFullYear(), newDate.getMonth(), 1));
        }
    };

    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    const paddingDays = Array.from({ length: firstDay }, (_, i) => i);

    const getEventsForDay = (date: Date) => {
        return events.filter(event =>
            event.date.getDate() === date.getDate() &&
            event.date.getMonth() === date.getMonth() &&
            event.date.getFullYear() === date.getFullYear()
        );
    };

    // CRUD Operations
    const handleAddBooking = () => {
        if (!formData.vehicle || !formData.customer || !formData.time) {
            alert('Please fill in all required fields');
            return;
        }

        const [hours, minutes] = formData.time.split(':').map(Number);
        const startHour = hours + (minutes / 60);

        const newEvent: CalendarEvent = {
            id: crypto.randomUUID(),
            title: `${formData.vehicle} ${formData.type === 'pickup' ? 'Pickup' : formData.type === 'return' ? 'Return' : 'Maintenance'}`,
            date: new Date(selectedDate),
            type: formData.type,
            car: formData.vehicle,
            time: formData.time,
            startHour: startHour,
            duration: 1,
            customerName: formData.customer,
            vehicleImage: 'https://images.unsplash.com/photo-1590362891991-f776e747a588?q=80&w=2069&auto=format&fit=crop'
        };

        setEvents([...events, newEvent]);
        resetForm();
        setIsAddMode(false);
    };

    const handleEditBooking = () => {
        if (!editingEventId || !formData.vehicle || !formData.customer || !formData.time) {
            alert('Please fill in all required fields');
            return;
        }

        const [hours, minutes] = formData.time.split(':').map(Number);
        const startHour = hours + (minutes / 60);

        setEvents(events.map(event => {
            if (event.id === editingEventId) {
                return {
                    ...event,
                    title: `${formData.vehicle} ${formData.type === 'pickup' ? 'Pickup' : formData.type === 'return' ? 'Return' : 'Maintenance'}`,
                    type: formData.type,
                    car: formData.vehicle,
                    time: formData.time,
                    startHour: startHour,
                    customerName: formData.customer
                };
            }
            return event;
        }));

        resetForm();
        setIsAddMode(false);
        setEditingEventId(null);
    };

    const handleDeleteBooking = (eventId: string) => {
        if (confirm('Are you sure you want to delete this booking?')) {
            setEvents(events.filter(event => event.id !== eventId));
        }
    };

    const startEditBooking = (event: CalendarEvent) => {
        setEditingEventId(event.id);
        setIsAddMode(true);
        const [hours, minutes] = event.time.split(':');
        setFormData({
            vehicle: event.car,
            customer: event.customerName || '',
            type: event.type,
            time: `${hours}:${minutes}`,
            notes: ''
        });
    };

    const resetForm = () => {
        setFormData({
            vehicle: '',
            customer: '',
            type: 'pickup',
            time: '',
            notes: ''
        });
        setEditingEventId(null);
    };

    const handleFormChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const selectedDayEvents = getEventsForDay(selectedDate);

    // Timeline configuration
    const START_HOUR = 6; // 6 AM
    const END_HOUR = 20; // 8 PM
    const HOURS = Array.from({ length: END_HOUR - START_HOUR + 1 }, (_, i) => i + START_HOUR);

    // Format for display
    const monthYear = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const selectedDateString = selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

    // Scroll to event function (simplified for now, could use refs)
    const scrollToEventCard = (eventId: string) => {
        const element = document.getElementById(`event-card-${eventId}`);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
            // Add highlight effect
            element.classList.add('ring-2', 'ring-primary', 'ring-offset-2');
            setTimeout(() => element.classList.remove('ring-2', 'ring-primary', 'ring-offset-2'), 2000);
        }
    };

    return (
        <RoleGuard requiredModule="calendar">
        <div className="flex flex-col h-[calc(100vh-6rem)] gap-6 relative">
            {/* Header Toolbar */}
            <div className="flex items-center justify-between bg-primary p-4 rounded-xl border border-gray-100 shadow-sm shrink-0">
                <div className="flex items-center gap-4">
                    <h2 className="text-xl font-bold text-white tracking-tight">{monthYear}</h2>
                    <div className="flex space-x-1 border border-white rounded-lg p-1 bg-primary">
                        <button
                            onClick={prevMonth}
                            className="p-1.5 hover:bg-white hover:shadow-sm rounded-md transition-all text-white hover:text-primary"
                        >
                            <FaChevronLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                            onClick={goToToday}
                            className="px-3 py-1 text-xs font-semibold text-white hover:bg-white hover:shadow-sm rounded-md transition-all hover:text-primary"
                        >
                            Today
                        </button>
                        <button
                            onClick={nextMonth}
                            className="p-1.5 hover:bg-white hover:shadow-sm rounded-md transition-all text-white hover:text-primary"
                        >
                            <FaChevronRight className="w-3.5 h-3.5" />
                        </button>
                    </div>
                </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-3 flex-1 min-h-0">
                {/* Left Column: Calendar Grid */}
                <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col overflow-hidden">
                    {/* Weekday Headers */}
                    <div className="grid grid-cols-7 border-b border-gray-200 shrink-0">
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                            <div key={day} className="bg-gray-50/50 text-center text-xs font-semibold text-gray-500 py-3 uppercase tracking-wider">
                                {day}
                            </div>
                        ))}
                    </div>

                    {/* Days Grid */}
                    <div className="grid grid-cols-7 flex-1 bg-gray-200 gap-px overflow-y-auto">
                        {/* Empty padding days */}
                        {paddingDays.map(i => (
                            <div key={`padding-${i}`} className="bg-white/50 min-h-[100px]" />
                        ))}

                        {/* Calendar Days */}
                        {days.map(day => {
                            const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
                            const dayEvents = getEventsForDay(date);
                            const isToday =
                                day === new Date().getDate() &&
                                currentDate.getMonth() === new Date().getMonth() &&
                                currentDate.getFullYear() === new Date().getFullYear();
                            const isSelected =
                                day === selectedDate.getDate() &&
                                currentDate.getMonth() === selectedDate.getMonth() &&
                                currentDate.getFullYear() === selectedDate.getFullYear();

                            return (
                                <div
                                    key={day}
                                    onClick={() => handleDateClick(date)}
                                    className={`
                                        min-h-[100px] p-2 transition-all cursor-pointer relative group flex flex-col gap-1
                                        ${isSelected ? 'bg-primary/5 ring-inset ring-2 ring-primary/20 z-10' : 'bg-white hover:bg-gray-50'}
                                    `}
                                >
                                    <div className="flex justify-between items-start">
                                        <span className={`
                                            text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full
                                            ${isToday ? 'bg-primary text-white shadow-sm' : 'text-gray-700 group-hover:bg-gray-200'}
                                            ${isSelected && !isToday ? 'text-primary font-bold' : ''}
                                        `}>
                                            {day}
                                        </span>
                                    </div>

                                    {/* Event Pills */}
                                    <div className="space-y-1 overflow-hidden">
                                        {dayEvents.slice(0, 3).map(event => {
                                            const style = EVENT_STYLES[event.type];
                                            return (
                                                <div
                                                    key={event.id}
                                                    className={`
                                                        text-[10px] px-1.5 py-0.5 rounded-sm border truncate font-medium
                                                        ${style.bg} ${style.text} ${style.border}
                                                    `}
                                                    title={`${event.title} - ${event.car}`}
                                                >
                                                    {event.time ? event.time.split(' ')[0] : ''} {event.title}
                                                </div>
                                            );
                                        })}
                                        {dayEvents.length > 3 && (
                                            <div className="text-[10px] text-gray-400 font-medium pl-1">
                                                +{dayEvents.length - 3} more
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Right Column: Context Panel (Existing) */}
                <div className="w-full lg:w-80 flex flex-col gap-6 h-full overflow-hidden hidden lg:flex">

                    {/* Selected Date Schedule */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col flex-1 overflow-hidden">
                        <div className="p-4 border-b border-gray-100 bg-gray-50/30">
                            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                                <FaCalendarDay className="text-gray-400" />
                                {isSelectedDateInCurrentMonth(selectedDate, currentDate) ? 'Selected Date' : 'Schedule'}
                            </h3>
                            <p className="text-xs text-gray-500 mt-1">{selectedDateString}</p>
                        </div>

                        <div className="p-4 overflow-y-auto flex-1 space-y-3">
                            {selectedDayEvents.length > 0 ? (
                                selectedDayEvents.map(event => (
                                    <div key={event.id} className="group relative pl-4 border-l-2 border-gray-200 hover:border-primary transition-colors py-1">
                                        <div className="absolute -left-[5px] top-2 w-2.5 h-2.5 rounded-full bg-white border-2 border-gray-300 group-hover:border-primary transition-colors" />
                                        <div className="bg-gray-50 rounded-lg p-3 group-hover:bg-white group-hover:shadow-sm border border-transparent group-hover:border-gray-100 transition-all cursor-pointer" onClick={() => { setIsModalOpen(true); setTimeout(() => scrollToEventCard(event.id), 300); }}>
                                            <div className="flex justify-between items-start mb-1">
                                                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold uppercase tracking-wide border ${EVENT_STYLES[event.type].bg} ${EVENT_STYLES[event.type].text} ${EVENT_STYLES[event.type].border}`}>
                                                    {event.type}
                                                </span>
                                                <span className="text-xs font-medium text-gray-500 flex items-center gap-1">
                                                    <FaClock className="w-3 h-3" />
                                                    {event.time}
                                                </span>
                                            </div>
                                            <h4 className="text-sm font-bold text-gray-800 mb-0.5">{event.title}</h4>
                                            <p className="text-xs text-gray-500 flex items-center gap-1.5">
                                                <FaCar className="w-3 h-3" />
                                                {event.car}
                                            </p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-10 opacity-60">
                                    <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                        <FaCalendarDay className="text-gray-400" />
                                    </div>
                                    <p className="text-sm text-gray-500">No events scheduled</p>
                                    <button
                                        onClick={() => { setIsModalOpen(true); setIsAddMode(true); }}
                                        className="mt-3 text-xs font-semibold text-primary hover:underline"
                                    >
                                        + Add Event
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Legend (Compact) */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 shrink-0">
                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Legend</h3>
                        <div className="grid grid-cols-2 gap-2">
                            {LEGEND_ITEMS.map((item) => (
                                <div key={item.type} className="flex items-center space-x-2">
                                    <span className={`w-2 h-2 rounded-full ${item.color}`} />
                                    <span className="text-xs text-gray-600 font-medium">{item.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Event Details Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 transition-all animate-in fade-in duration-300">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-5xl h-[85vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-300 border border-white/20">
                        {/* Modal Header */}
                        <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0 z-10 shrink-0">
                            <div className="flex items-center gap-6">
                                <div>
                                    <h3 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-3">
                                        {selectedDate.toLocaleDateString('en-US', { day: 'numeric', month: 'long' })}
                                        {/* Day Navigation */}
                                        <div className="flex items-center gap-1 ml-2">
                                            <button onClick={prevDay} className="p-1 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors">
                                                <FaChevronLeft className="w-4 h-4" />
                                            </button>
                                            <button onClick={nextDay} className="p-1 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors">
                                                <FaChevronRight className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </h3>
                                    <p className="text-sm font-medium text-gray-400 mt-1 uppercase tracking-wide">
                                        {selectedDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric' })}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="p-2.5 bg-gray-50 hover:bg-gray-100 rounded-full transition-all text-gray-400 hover:text-gray-600 hover:rotate-90 duration-300"
                                >
                                    <FaTimes className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        {/* Modal Body */}
                        <div className="flex flex-col lg:flex-row h-full overflow-hidden bg-white">
                            {/* Left Column: Timeline View */}
                            <div className="w-full lg:w-1/3 border-r border-gray-100 bg-gray-50/50 flex flex-col h-full overflow-hidden relative">
                                <div className="flex-1 overflow-y-auto custom-scrollbar relative pt-6">
                                    {/* Timeline Grid */}
                                    <div className="relative min-h-[800px]"> {/* Ensure enough height for scrolling */}
                                        {HOURS.map((hour) => (
                                            <div key={hour} className="absolute w-full border-t border-gray-200/60" style={{ top: `${(hour - START_HOUR) * 60}px`, height: '60px' }}>
                                                <span className="absolute -top-3 left-2 text-xs font-medium text-gray-400 bg-gray-50/50 px-1">
                                                    {hour > 12 ? `${hour - 12} PM` : hour === 12 ? '12 PM' : `${hour} AM`}
                                                </span>
                                            </div>
                                        ))}

                                        {/* Events Blocks */}
                                        {selectedDayEvents.map((event) => {
                                            const top = (event.startHour - START_HOUR) * 60;
                                            const height = event.duration * 60;
                                            return (
                                                <div
                                                    key={event.id}
                                                    onClick={() => { setIsAddMode(false); scrollToEventCard(event.id); }}
                                                    className={`absolute left-16 right-2 rounded-lg p-2 border shadow-sm hover:shadow-md transition-shadow cursor-pointer ${EVENT_STYLES[event.type].bg} ${EVENT_STYLES[event.type].border} hover:scale-[1.02] backdrop-blur-sm bg-opacity-90`}
                                                    style={{ top: `${top}px`, height: `${height}px` }}
                                                    title={`${event.title} (${event.startHour}:00 - ${event.startHour + event.duration}:00)`}
                                                >
                                                    <div className={`text-[10px] font-bold uppercase tracking-wide mb-0.5 ${EVENT_STYLES[event.type].text}`}>
                                                        {event.type}
                                                    </div>
                                                    <div className="text-xs font-bold text-gray-800 leading-tight line-clamp-2">
                                                        {event.title}
                                                    </div>
                                                    <div className="text-[10px] text-gray-500 mt-0.5 flex items-center gap-1">
                                                        <FaClock className="w-2.5 h-2.5" />
                                                        {event.time}
                                                    </div>
                                                </div>
                                            );
                                        })}

                                        {/* Current Time Indicator (Only if today) */}
                                        {selectedDate.getDate() === new Date().getDate() && selectedDate.getMonth() === new Date().getMonth() && (
                                            <div className="absolute left-0 right-0 border-t-2 border-red-500 z-20 pointer-events-none flex items-center"
                                                style={{ top: `${(new Date().getHours() + new Date().getMinutes() / 60 - START_HOUR) * 60}px` }}>
                                                <div className="absolute -left-1 w-2 h-2 bg-red-500 rounded-full" />
                                                <span className="absolute left-2 -top-5 text-[10px] font-bold text-white bg-red-500 px-1.5 py-0.5 rounded-sm">
                                                    NOW
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Right Column: Detailed List OR Form */}
                            <div className="flex-1 overflow-y-auto custom-scrollbar bg-white p-6 relative">
                                {isAddMode ? (
                                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
                                        <div className="mb-6">
                                            <h4 className="text-xl font-bold text-gray-900">
                                                {editingEventId ? 'Edit Booking' : 'New Booking Details'}
                                            </h4>
                                            <p className="text-sm text-gray-500">
                                                {editingEventId ? 'Update the booking information below.' : 'Enter information for the new schedule entry.'}
                                            </p>
                                        </div>

                                        <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); editingEventId ? handleEditBooking() : handleAddBooking(); }}>
                                            <div className="grid grid-cols-2 gap-5">
                                                <div className="space-y-1.5">
                                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Vehicle *</label>
                                                    <input
                                                        type="text"
                                                        value={formData.vehicle}
                                                        onChange={(e) => handleFormChange('vehicle', e.target.value)}
                                                        placeholder="e.g., Toyota Vios 2023"
                                                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium text-gray-800 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                                        required
                                                    />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Customer *</label>
                                                    <input
                                                        type="text"
                                                        value={formData.customer}
                                                        onChange={(e) => handleFormChange('customer', e.target.value)}
                                                        placeholder="Customer Name"
                                                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium text-gray-800 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                                        required
                                                    />
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-5">
                                                <div className="space-y-1.5">
                                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Type *</label>
                                                    <div className="flex gap-2">
                                                        {(['pickup', 'return', 'maintenance'] as EventType[]).map(type => (
                                                            <button
                                                                type="button"
                                                                key={type}
                                                                onClick={() => handleFormChange('type', type)}
                                                                className={`px-3 py-2 rounded-lg text-xs font-bold uppercase border transition-all capitalize flex-1 ${formData.type === type
                                                                    ? 'border-primary bg-primary text-white'
                                                                    : 'border-gray-200 hover:border-primary hover:text-primary'
                                                                    }`}
                                                            >
                                                                {type}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="space-y-1.5">
                                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Time *</label>
                                                    <input
                                                        type="time"
                                                        value={formData.time}
                                                        onChange={(e) => handleFormChange('time', e.target.value)}
                                                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium text-gray-800 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                                        required
                                                    />
                                                </div>
                                            </div>

                                            <div className="space-y-1.5">
                                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Notes</label>
                                                <textarea
                                                    rows={3}
                                                    value={formData.notes}
                                                    onChange={(e) => handleFormChange('notes', e.target.value)}
                                                    placeholder="Add any special instructions..."
                                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium text-gray-800 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all resize-none"
                                                ></textarea>
                                            </div>

                                            <div className="pt-4 flex justify-end gap-3">
                                                <button
                                                    type="button"
                                                    onClick={() => { setIsAddMode(false); resetForm(); }}
                                                    className="px-5 py-2.5 text-sm font-semibold text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-xl transition-all"
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    type="submit"
                                                    className="px-6 py-2.5 text-sm font-bold text-white bg-primary hover:bg-primary/90 rounded-xl shadow-lg shadow-primary/30 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
                                                >
                                                    {editingEventId ? 'Update Booking' : 'Create Booking'}
                                                </button>
                                            </div>
                                        </form>
                                    </div>
                                ) : (
                                    <div className="space-y-4 pb-20"> {/* pb-20 for footer spacing */}
                                        {selectedDayEvents.length > 0 ? (
                                            selectedDayEvents.map((event) => (
                                                <div
                                                    key={event.id}
                                                    id={`event-card-${event.id}`}
                                                    className="group bg-white rounded-2xl p-4 shadow-sm hover:shadow-md transition-all border border-gray-100 hover:border-gray-200 scroll-mt-20 duration-300"
                                                >
                                                    <div className="flex flex-col sm:flex-row gap-5">
                                                        {/* Vehicle Image */}
                                                        <div className="relative w-full sm:w-28 h-28 shrink-0 rounded-xl overflow-hidden bg-gray-100">
                                                            {event.vehicleImage ? (
                                                                <img
                                                                    src={event.vehicleImage}
                                                                    alt={event.car}
                                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                                                />
                                                            ) : (
                                                                <div className="w-full h-full flex items-center justify-center text-gray-300">
                                                                    <FaCar className="w-8 h-8" />
                                                                </div>
                                                            )}
                                                        </div>

                                                        {/* Event Content */}
                                                        <div className="flex-1 min-w-0 py-1">
                                                            <div className="flex justify-between items-start mb-2">
                                                                <div>
                                                                    <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide mb-2 ${EVENT_STYLES[event.type].bg} ${EVENT_STYLES[event.type].text} border ${EVENT_STYLES[event.type].border}`}>
                                                                        {event.type}
                                                                    </div>
                                                                    <h4 className="text-lg font-bold text-gray-900 leading-tight">{event.title}</h4>
                                                                </div>
                                                                <div className="flex items-center gap-2">
                                                                    <p className="text-lg font-bold text-gray-900">{event.time}</p>
                                                                    <div className="flex items-center gap-1 ml-2">
                                                                        <button
                                                                            onClick={() => startEditBooking(event)}
                                                                            className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-primary transition-colors"
                                                                            title="Edit booking"
                                                                        >
                                                                            <FaEdit className="w-3.5 h-3.5" />
                                                                        </button>
                                                                        <button
                                                                            onClick={() => handleDeleteBooking(event.id)}
                                                                            className="p-2 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500 transition-colors"
                                                                            title="Delete booking"
                                                                        >
                                                                            <FaTrash className="w-3.5 h-3.5" />
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            <div className="grid grid-cols-2 gap-4 mt-3 pt-3 border-t border-gray-50">
                                                                <div className="flex items-center gap-3">
                                                                    <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 shrink-0">
                                                                        <FaCar className="w-3.5 h-3.5" />
                                                                    </div>
                                                                    <div className="truncate">
                                                                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Vehicle</p>
                                                                        <p className="text-sm font-semibold text-gray-700 truncate">{event.car}</p>
                                                                    </div>
                                                                </div>
                                                                <div className="flex items-center gap-3">
                                                                    <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 shrink-0">
                                                                        <FaUser className="w-3.5 h-3.5" />
                                                                    </div>
                                                                    <div className="truncate">
                                                                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Customer</p>
                                                                        <p className="text-sm font-semibold text-gray-700 truncate">{event.customerName || 'N/A'}</p>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="flex flex-col items-center justify-center py-16 text-center h-full">
                                                <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                                                    <FaCalendarDay className="text-gray-300 w-8 h-8" />
                                                </div>
                                                <h3 className="text-lg font-bold text-gray-900">No Events Scheduled</h3>
                                                <p className="text-gray-500 max-w-xs mx-auto mt-1">
                                                    There are no pickups, returns, or maintenance tasks scheduled for this day.
                                                </p>
                                                <button
                                                    onClick={() => setIsAddMode(true)}
                                                    className="mt-4 px-5 py-2 text-sm font-bold text-primary bg-primary/5 hover:bg-primary/10 rounded-lg transition-colors"
                                                >
                                                    + Create First Booking
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Modal Footer (Floating) - Only show if NOT in add mode (form handles its own actions) */}
                                {!isAddMode && (
                                    <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-white via-white/95 to-transparent flex justify-end gap-3 rounded-b-3xl pointer-events-none">
                                        <div className="pointer-events-auto flex gap-3">
                                            <button
                                                onClick={() => setIsModalOpen(false)}
                                                className="px-5 py-2.5 text-sm font-semibold text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-xl transition-all shadow-sm bg-white border border-gray-100"
                                            >
                                                Close
                                            </button>
                                            <button
                                                onClick={() => setIsAddMode(true)}
                                                className="px-5 py-2.5 text-sm font-bold text-white bg-black hover:bg-gray-800 rounded-xl shadow-lg shadow-gray-200 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
                                            >
                                                Add Booking
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
        </RoleGuard>
    );
}

function isSelectedDateInCurrentMonth(selected: Date, current: Date) {
    return selected.getMonth() === current.getMonth() && selected.getFullYear() === current.getFullYear();
}

