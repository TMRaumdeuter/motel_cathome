export type UserRole = 'CUSTOMER' | 'STAFF' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar?: string;
  welcomeVoucher?: any;
  activeVouchers?: any[];
}

export type RoomStatus = 'AVAILABLE' | 'OCCUPIED' | 'CLEANING' | 'MAINTENANCE';
export type RoomType = 'STANDARD' | 'DELUXE' | 'SUITE' | 'VILLA' | 'IMAX';

export interface Room {
  id: string;
  roomNumber: string;
  name: string;
  type: RoomType;
  pricePerNight: number;
  capacity: number;
  status: RoomStatus;
  images: string[];
  amenities: string[];
  description: string;
  smartLockId?: string;
  currentPinCode?: string;
}

export type BookingStatus =
  | 'PENDING_ID'
  | 'AWAITING_PAYMENT'
  | 'CONFIRMED'
  | 'CHECKED_IN'
  | 'COMPLETED'
  | 'CANCEL_REQUESTED'
  | 'CANCELLED';
export type PaymentStatus = 'UNPAID' | 'PENDING' | 'PAID' | 'REFUNDED';
export type RentalType = 'HOURLY' | 'OVERNIGHT' | 'DAILY';

export interface Booking {
  id: string;
  bookingCode: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerCccd?: string;
  cccdFrontPhoto?: string;
  cccdBackPhoto?: string;
  rentalType?: RentalType;
  checkInTime?: string;
  checkOutTime?: string;
  hours?: number;
  roomId: string;
  roomNumber: string;
  roomName: string;
  checkInDate: string;
  checkOutDate: string;
  nights: number;
  totalPrice: number;
  voucherCode?: string;
  discountAmount?: number;
  foodItems?: Array<{ id: string; name: string; price: number; quantity: number }>;
  dailyCleaning?: boolean;
  laundryService?: boolean;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  doorPinCode: string; // Mã số mở cửa thông minh
  createdAt: string;
}

export interface AttendanceRecord {
  id: string;
  staffId: string;
  staffName: string;
  checkInTime: string;
  latitude: number;
  longitude: number;
  distanceMeters: number;
  isWithinRadius: boolean;
  status: 'ON_TIME' | 'LATE';
  shift: 'Sáng' | 'Chiều' | 'Đêm';
}

