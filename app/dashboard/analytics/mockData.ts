// ─── Analytics Mock Data ─────────────────────────────────────

export const SALES_TREND = [
  { month: 'Jan', bookings: 89, lastYear: 72, income: 890000 },
  { month: 'Feb', bookings: 95, lastYear: 80, income: 1045000 },
  { month: 'Mar', bookings: 102, lastYear: 88, income: 1122000 },
  { month: 'Apr', bookings: 98, lastYear: 91, income: 1029000 },
  { month: 'May', bookings: 110, lastYear: 95, income: 1210000 },
  { month: 'Jun', bookings: 118, lastYear: 102, income: 1298000 },
  { month: 'Jul', bookings: 125, lastYear: 108, income: 1437500 },
  { month: 'Aug', bookings: 120, lastYear: 112, income: 1320000 },
  { month: 'Sep', bookings: 115, lastYear: 105, income: 1207500 },
  { month: 'Oct', bookings: 108, lastYear: 98, income: 1134000 },
  { month: 'Nov', bookings: 112, lastYear: 104, income: 1176000 },
  { month: 'Dec', bookings: 124, lastYear: 110, income: 1488000 },
];

// Hourly trend data for "Today" – 6AM to 10PM
export const HOURLY_TREND = [
  { hour: '6AM',  bookings: 0, income: 0 },
  { hour: '7AM',  bookings: 1, income: 12000 },
  { hour: '8AM',  bookings: 2, income: 24000 },
  { hour: '9AM',  bookings: 3, income: 36000 },
  { hour: '10AM', bookings: 2, income: 24000 },
  { hour: '11AM', bookings: 1, income: 12000 },
  { hour: '12PM', bookings: 2, income: 28000 },
  { hour: '1PM',  bookings: 3, income: 39000 },
  { hour: '2PM',  bookings: 2, income: 26000 },
  { hour: '3PM',  bookings: 1, income: 12000 },
  { hour: '4PM',  bookings: 2, income: 24000 },
  { hour: '5PM',  bookings: 3, income: 36000 },
  { hour: '6PM',  bookings: 2, income: 28000 },
  { hour: '7PM',  bookings: 1, income: 14000 },
  { hour: '8PM',  bookings: 1, income: 12000 },
  { hour: '9PM',  bookings: 0, income: 0 },
  { hour: '10PM', bookings: 0, income: 0 },
];

// Weekly trend data for "This Month" / "Last Month" – 4 weeks
export const WEEKLY_TREND_THIS_MONTH = [
  { week: 'Week 1', bookings: 28, income: 336000 },
  { week: 'Week 2', bookings: 32, income: 384000 },
  { week: 'Week 3', bookings: 34, income: 408000 },
  { week: 'Week 4', bookings: 30, income: 360000 },
];

export const WEEKLY_TREND_LAST_MONTH = [
  { week: 'Week 1', bookings: 24, income: 288000 },
  { week: 'Week 2', bookings: 28, income: 336000 },
  { week: 'Week 3', bookings: 30, income: 360000 },
  { week: 'Week 4', bookings: 26, income: 312000 },
];

export const WEEKLY_SALES = [
  { day: 'Mon', bookings: 14, income: 168000 },
  { day: 'Tue', bookings: 12, income: 144000 },
  { day: 'Wed', bookings: 16, income: 192000 },
  { day: 'Thu', bookings: 18, income: 216000 },
  { day: 'Fri', bookings: 24, income: 312000 },
  { day: 'Sat', bookings: 28, income: 392000 },
  { day: 'Sun', bookings: 22, income: 286000 },
];

export const BOOKING_STATUS = [
  { status: 'Active', count: 23, color: '#22c55e', bg: 'bg-green-500' },
  { status: 'Completed', count: 101, color: '#6b7280', bg: 'bg-gray-500' },
  { status: 'Upcoming', count: 12, color: '#3b82f6', bg: 'bg-blue-500' },
  { status: 'Cancelled', count: 3, color: '#ef4444', bg: 'bg-red-500' },
];

export const TOP_VEHICLES = [
  { name: 'Honda Civic', plate: 'ABC-123', bookings: 45, utilization: 89 },
  { name: 'Toyota Hilux', plate: 'XYZ-789', bookings: 38, utilization: 82 },
  { name: 'Mitsubishi Xpander', plate: 'DEF-456', bookings: 32, utilization: 76 },
  { name: 'Toyota Vios', plate: 'MNO-321', bookings: 30, utilization: 71 },
  { name: 'Mazda 3', plate: 'GHI-012', bookings: 28, utilization: 68 },
  { name: 'Suzuki Swift', plate: 'JKL-345', bookings: 24, utilization: 60 },
  { name: 'Honda City', plate: 'PQR-654', bookings: 22, utilization: 55 },
  { name: 'Toyota Fortuner', plate: 'STU-987', bookings: 20, utilization: 52 },
];

export const FLEET_VEHICLES = [
  { name: 'Honda Civic', plate: 'ABC-123', status: 'rented', daysRented: 22, daysAvailable: 8, utilization: 73, mileage: 45200, lastService: '2026-01-15' },
  { name: 'Toyota Hilux', plate: 'XYZ-789', status: 'available', daysRented: 18, daysAvailable: 12, utilization: 60, mileage: 62100, lastService: '2026-01-20' },
  { name: 'Mitsubishi Xpander', plate: 'DEF-456', status: 'rented', daysRented: 25, daysAvailable: 5, utilization: 83, mileage: 38400, lastService: '2026-02-01' },
  { name: 'Toyota Vios', plate: 'MNO-321', status: 'rented', daysRented: 20, daysAvailable: 10, utilization: 67, mileage: 51800, lastService: '2026-01-28' },
  { name: 'Mazda 3', plate: 'GHI-012', status: 'available', daysRented: 15, daysAvailable: 15, utilization: 50, mileage: 29700, lastService: '2026-02-05' },
  { name: 'Suzuki Swift', plate: 'JKL-345', status: 'maintenance', daysRented: 12, daysAvailable: 18, utilization: 40, mileage: 67300, lastService: '2026-02-08' },
  { name: 'Honda City', plate: 'PQR-654', status: 'rented', daysRented: 24, daysAvailable: 6, utilization: 80, mileage: 42100, lastService: '2026-01-10' },
  { name: 'Toyota Fortuner', plate: 'STU-987', status: 'available', daysRented: 10, daysAvailable: 20, utilization: 33, mileage: 78500, lastService: '2026-01-25' },
  { name: 'Nissan Navara', plate: 'VWX-210', status: 'out_of_service', daysRented: 0, daysAvailable: 0, utilization: 0, mileage: 95200, lastService: '2025-12-15' },
  { name: 'Hyundai Accent', plate: 'YZA-543', status: 'rented', daysRented: 21, daysAvailable: 9, utilization: 70, mileage: 35600, lastService: '2026-02-03' },
];

export const DAMAGE_REPORTS = [
  { vehicle: 'Toyota Hilux XYZ-789', date: '2026-02-08', description: 'Minor scratch on rear bumper', status: 'pending', severity: 'low' },
  { vehicle: 'Honda Civic ABC-123', date: '2026-02-05', description: 'Small dent on driver door', status: 'fixed', severity: 'low' },
  { vehicle: 'Nissan Navara VWX-210', date: '2026-01-28', description: 'Windshield crack', status: 'pending', severity: 'high' },
  { vehicle: 'Suzuki Swift JKL-345', date: '2026-01-20', description: 'Flat tire replaced', status: 'fixed', severity: 'medium' },
];

export const BOOKING_FUNNEL = [
  { stage: 'Website Visits', count: 4500, percent: 100 },
  { stage: 'Browse Vehicles', count: 2800, percent: 62 },
  { stage: 'Start Booking', count: 680, percent: 15 },
  { stage: 'Complete Checkout', count: 420, percent: 9.3 },
  { stage: 'Confirmed', count: 380, percent: 8.4 },
];

export const SALES_BY_VEHICLE = [
  { name: 'Honda Civic', bookings: 45, income: 540000 },
  { name: 'Toyota Hilux', bookings: 38, income: 570000 },
  { name: 'Mitsubishi Xpander', bookings: 32, income: 416000 },
  { name: 'Toyota Vios', bookings: 30, income: 300000 },
  { name: 'Mazda 3', bookings: 28, income: 336000 },
  { name: 'Suzuki Swift', bookings: 24, income: 216000 },
  { name: 'Honda City', bookings: 22, income: 242000 },
  { name: 'Toyota Fortuner', bookings: 20, income: 400000 },
];

export const CUSTOMER_SEGMENTS = [
  { type: 'New Customers', bookings: 52, color: '#3b82f6' },
  { type: 'Returning Customers', bookings: 72, color: '#22c55e' },
];

export const VOUCHER_PERFORMANCE = [
  { code: 'WELCOME20', uses: 45, conversionRate: 78, status: 'active' },
  { code: 'SUMMER2026', uses: 32, conversionRate: 65, status: 'active' },
  { code: 'LOYALTY10', uses: 28, conversionRate: 85, status: 'active' },
  { code: 'WEEKEND15', uses: 19, conversionRate: 72, status: 'expired' },
  { code: 'FLASH50', uses: 12, conversionRate: 92, status: 'expired' },
];

export const PENDING_BOOKINGS = [
  { id: 'BK-2026-198', customer: 'Maria Santos', vehicle: 'Honda Civic', timePending: '15 min', pickupDate: 'Feb 12' },
  { id: 'BK-2026-199', customer: 'Carlos Reyes', vehicle: 'Toyota Vios', timePending: '28 min', pickupDate: 'Feb 12' },
  { id: 'BK-2026-200', customer: 'Anna Cruz', vehicle: 'Mazda 3', timePending: '45 min', pickupDate: 'Feb 13' },
  { id: 'BK-2026-201', customer: 'James Tan', vehicle: 'Mitsubishi Xpander', timePending: '1 hour', pickupDate: 'Feb 14' },
];

export const CUSTOMER_REVIEWS = [
  { customer: 'Maria Santos', vehicle: 'Honda Civic', rating: 5, comment: 'Excellent condition, very clean!', date: '2026-02-10' },
  { customer: 'Carlos Reyes', vehicle: 'Toyota Hilux', rating: 4, comment: 'Great truck, smooth rental process', date: '2026-02-09' },
  { customer: 'Anna Cruz', vehicle: 'Mazda 3', rating: 5, comment: 'Will definitely rent again!', date: '2026-02-08' },
  { customer: 'James Tan', vehicle: 'Toyota Vios', rating: 3, comment: 'Car was okay, pickup a bit delayed', date: '2026-02-07' },
  { customer: 'Lisa Gomez', vehicle: 'Suzuki Swift', rating: 4, comment: 'Good value for money', date: '2026-02-06' },
];

export const BUSIEST_DAYS = [
  { day: 'Monday', bookings: 14, percent: 10 },
  { day: 'Tuesday', bookings: 12, percent: 9 },
  { day: 'Wednesday', bookings: 16, percent: 12 },
  { day: 'Thursday', bookings: 18, percent: 13 },
  { day: 'Friday', bookings: 24, percent: 18 },
  { day: 'Saturday', bookings: 28, percent: 21 },
  { day: 'Sunday', bookings: 22, percent: 17 },
];

export const POPULAR_ADDONS = [
  { name: 'Full Insurance', adoption: 72 },
  { name: 'GPS Navigation', adoption: 45 },
  { name: 'Child Seat', adoption: 18 },
  { name: 'Extra Driver', adoption: 25 },
  { name: 'Roadside Assist', adoption: 38 },
];

export const MONTHLY_COMPARISON = {
  thisMonth: { sales: 124, income: 1488000, customers: 34, avgDuration: 4.2, satisfaction: 4.6, onTime: 92 },
  lastMonth: { sales: 108, income: 1296000, customers: 28, avgDuration: 3.8, satisfaction: 4.4, onTime: 89 },
};

export const YEARLY_COMPARISON = {
  thisYear: { totalSales: 1316, totalIncome: 15357000, totalCustomers: 456, avgUtilization: 67 },
  lastYear: { totalSales: 1065, totalIncome: 11715000, totalCustomers: 380, avgUtilization: 58 },
};

export const RECENT_ACTIVITY = [
  { time: '5 min ago', action: 'New booking confirmed', detail: 'Honda Civic → Maria Santos', type: 'booking' },
  { time: '12 min ago', action: 'Vehicle returned', detail: 'Toyota Hilux ← Carlos Reyes', type: 'return' },
  { time: '25 min ago', action: 'Payment received', detail: '₱12,500 from Anna Cruz', type: 'payment' },
  { time: '45 min ago', action: 'New customer signup', detail: 'James Tan joined', type: 'customer' },
  { time: '1 hour ago', action: 'Booking cancelled', detail: 'Mazda 3 — Lisa Gomez', type: 'cancel' },
  { time: '1.5 hours ago', action: 'Vehicle dispatched', detail: 'Xpander → Roberto Lim', type: 'dispatch' },
  { time: '2 hours ago', action: 'Damage reported', detail: 'Minor scratch on Hilux', type: 'damage' },
  { time: '3 hours ago', action: 'Maintenance complete', detail: 'Suzuki Swift ready', type: 'maintenance' },
];
