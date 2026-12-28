import { RoomStatus, BookingStatus } from '../types';
import { COLORS } from '../constants/colors';

export function formatVND(amount: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(amount);
}

export function getRoomStatusInfo(status: RoomStatus): { text: string; color: string; bg: string } {
  switch (status) {
    case 'AVAILABLE':
      return { text: 'Phòng trống', color: '#065F46', bg: '#D1FAE5' };
    case 'OCCUPIED':
      return { text: 'Đang có khách', color: '#991B1B', bg: '#FEE2E2' };
    case 'CLEANING':
      return { text: 'Cần dọn dẹp', color: '#92400E', bg: '#FEF3C7' };
    case 'MAINTENANCE':
      return { text: 'Đang bảo trì', color: '#374151', bg: '#E5E7EB' };
    default:
      return { text: 'Không xác định', color: '#6B7280', bg: '#F3F4F6' };
  }
}

export function getBookingStatusInfo(status: BookingStatus): { text: string; color: string; bg: string } {
  switch (status) {
    case 'PENDING_ID':
      return { text: 'Chờ duyệt CCCD', color: '#B45309', bg: '#FEF3C7' };
    case 'AWAITING_PAYMENT':
      return { text: 'Chờ thanh toán QR', color: '#BE185D', bg: '#FDF2F8' };
    case 'CONFIRMED':
      return { text: 'Đã xác nhận', color: '#1E40AF', bg: '#DBEAFE' };
    case 'CHECKED_IN':
      return { text: 'Đang lưu trú', color: '#065F46', bg: '#D1FAE5' };
    case 'COMPLETED':
      return { text: 'Đã trả phòng', color: '#4B5563', bg: '#F3F4F6' };
    case 'CANCEL_REQUESTED':
      return { text: 'Chờ duyệt hủy', color: '#B45309', bg: '#FEF3C7' };
    case 'CANCELLED':
      return { text: 'Đã hủy đơn', color: '#991B1B', bg: '#FEE2E2' };
    default:
      return { text: status, color: '#4B5563', bg: '#F3F4F6' };
  }
}

