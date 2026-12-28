import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AttendanceRecord } from '../../types';

interface AttendanceState {
  records: AttendanceRecord[];
}

const initialState: AttendanceState = {
  records: [
    {
      id: 'att-1',
      staffId: 'staff-1',
      staffName: 'Trần Thị Mai',
      checkInTime: '2026-11-04 07:45',
      latitude: 21.1097,
      longitude: 106.3985,
      distanceMeters: 18,
      isWithinRadius: true,
      status: 'ON_TIME',
      shift: 'Sáng',
    },
  ],
};

export const attendanceSlice = createSlice({
  name: 'attendance',
  initialState,
  reducers: {
    addAttendance: (state, action: PayloadAction<AttendanceRecord>) => {
      state.records.unshift(action.payload);
    },
  },
});

export const { addAttendance } = attendanceSlice.actions;
export default attendanceSlice.reducer;

