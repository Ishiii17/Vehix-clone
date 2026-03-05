// Database row types — mirrors Supabase table schemas

export interface Car {
  car_id: string;
  brand: string;
  model: string;
  year: number;
  type: string;
  plate_number: string;
  capacity: number;
  transmission: string;
  fuel_type: string;
  rate_per_day: number;
  status: 'available' | 'unavailable' | 'maintenance';
  current_mileage: number;
}

export interface Reservation {
  reservation_id: string;
  car_id: string;
  user_id: string;
  reference_code: string;
  rental_price: number;
  status: 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled' | 'rejected';
  start_date: string;
  end_date: string;
  pickup_location: string;
  created_at: string;
  // Joined relations
  car?: Pick<Car, 'brand' | 'model' | 'plate_number'>;
  users?: Pick<UserProfile, 'first_name' | 'last_name'>;
}

export interface Voucher {
  voucher_id: string;
  voucher_code: string;
  user_id: string | null;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  valid_from: string;
  valid_until: string;
  max_uses: number;
  times_used: number;
  status: 'active' | 'expired' | 'disabled' | 'used';
}

export interface Inspection {
  inspection_id: string;
  car_id: string;
  inspected_by: string;
  status: 'pending' | 'passed' | 'failed' | 'completed';
  damages: string;
  damage_cost: number;
  is_damage: boolean;
  comments: string;
  // Joined relations
  car?: Pick<Car, 'brand' | 'model' | 'plate_number'>;
}

export interface Maintenance {
  maintenance_id: string;
  car_id: string;
  service_type: string;
  description: string;
  cost: number;
  performed_by: string;
  schedule_date: string;
  date_performed: string | null;
  created_at: string;
  // Joined relations
  car?: Pick<Car, 'brand' | 'model' | 'plate_number'>;
}

export interface Feedback {
  feedback_id: string;
  rating: number;
  message: string;
  date_posted: string;
  car_id: string;
  user_id: string;
  // Joined relations
  users?: Pick<UserProfile, 'first_name' | 'last_name'>;
  car?: Pick<Car, 'brand' | 'model'>;
}

export interface Transaction {
  transaction_id: string;
  amount: number;
  reservation_id: string;
  user_id: string;
  created_at: string;
}

export interface UserProfile {
  user_id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone_number: string;
  created_at: string;
  role_id: string;
  permission_id: string;
}

export interface UserRole {
  role_id: string;
  role_name: 'admin' | 'staff' | 'customer';
}

export interface Permission {
  permission_id: string;
  permission_name: string;
}

export interface Document {
  document_id: string;
  user_id: string;
  document_type: string;
  status: 'pending' | 'approved' | 'rejected';
  uploaded_at: string;
}

export interface ActivityLog {
  log_id: string;
  activity: string;
  timestamp: string;
  user_id: string;
}

export interface Notification {
  notif_id: string;
  title: string;
  content: string;
  timestamp: string;
  is_read: boolean;
}
