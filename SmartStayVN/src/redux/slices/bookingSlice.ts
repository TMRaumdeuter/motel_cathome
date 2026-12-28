import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Booking, BookingStatus, PaymentStatus } from '../../types';
import { INITIAL_BOOKINGS } from '../../constants/mockData';

interface BookingState {
  bookings: Booking[];
  currentBooking: Booking | null;
}

const initialState: BookingState = {
  bookings: INITIAL_BOOKINGS,
  currentBooking: null,
};

export const bookingSlice = createSlice({
  name: 'bookings',
  initialState,
  reducers: {
    setBookings: (state, action: PayloadAction<Booking[]>) => {
      state.bookings = action.payload;
    },
    addBooking: (state, action: PayloadAction<Booking>) => {
      state.bookings.unshift(action.payload);
      state.currentBooking = action.payload;
    },
    updateBookingStatus: (
      state,
      action: PayloadAction<{ bookingId: string; status: BookingStatus }>
    ) => {
      const bk = state.bookings.find((b) => b.id === action.payload.bookingId);
      if (bk) {
        bk.status = action.payload.status;
      }
    },
    updatePaymentStatus: (
      state,
      action: PayloadAction<{ bookingId: string; paymentStatus: PaymentStatus }>
    ) => {
      const bk = state.bookings.find((b) => b.id === action.payload.bookingId);
      if (bk) {
        bk.paymentStatus = action.payload.paymentStatus;
      }
    },
    updateCheckInCccd: (
      state,
      action: PayloadAction<{ bookingId: string; cccd: string; photoUri: string }>
    ) => {
      const bk = state.bookings.find((b) => b.id === action.payload.bookingId);
      if (bk) {
        bk.customerCccd = action.payload.cccd;
        bk.cccdFrontPhoto = action.payload.photoUri;
        bk.status = 'CHECKED_IN';
      }
    },
    setCurrentBooking: (state, action: PayloadAction<Booking | null>) => {
      state.currentBooking = action.payload;
    },
  },
});

export const {
  setBookings,
  addBooking,
  updateBookingStatus,
  updatePaymentStatus,
  updateCheckInCccd,
  setCurrentBooking,
} = bookingSlice.actions;

export default bookingSlice.reducer;

