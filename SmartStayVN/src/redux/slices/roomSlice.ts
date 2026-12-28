import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Room, RoomStatus } from '../../types';
import { INITIAL_ROOMS } from '../../constants/mockData';

interface RoomState {
  rooms: Room[];
  selectedRoom: Room | null;
  filterType: string;
  filterStatus: string;
}

const initialState: RoomState = {
  rooms: INITIAL_ROOMS,
  selectedRoom: null,
  filterType: 'ALL',
  filterStatus: 'ALL',
};

export const roomSlice = createSlice({
  name: 'rooms',
  initialState,
  reducers: {
    setRooms: (state, action: PayloadAction<Room[]>) => {
      state.rooms = action.payload;
    },
    selectRoom: (state, action: PayloadAction<Room | null>) => {
      state.selectedRoom = action.payload;
    },
    updateRoomStatus: (state, action: PayloadAction<{ roomId: string; status: RoomStatus }>) => {
      const room = state.rooms.find((r) => r.id === action.payload.roomId);
      if (room) {
        room.status = action.payload.status;
      }
    },
    addRoom: (state, action: PayloadAction<Room>) => {
      state.rooms.unshift(action.payload);
    },
    updateRoom: (state, action: PayloadAction<Room>) => {
      const index = state.rooms.findIndex((r) => r.id === action.payload.id);
      if (index !== -1) {
        state.rooms[index] = action.payload;
      }
    },
    deleteRoom: (state, action: PayloadAction<string>) => {
      state.rooms = state.rooms.filter((r) => r.id !== action.payload);
    },
    setFilterType: (state, action: PayloadAction<string>) => {
      state.filterType = action.payload;
    },
    setFilterStatus: (state, action: PayloadAction<string>) => {
      state.filterStatus = action.payload;
    },
  },
});

export const {
  setRooms,
  selectRoom,
  updateRoomStatus,
  addRoom,
  updateRoom,
  deleteRoom,
  setFilterType,
  setFilterStatus,
} = roomSlice.actions;

export default roomSlice.reducer;

