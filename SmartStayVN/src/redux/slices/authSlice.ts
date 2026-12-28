import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { User, UserRole } from '../../types';
import { MOCK_USERS } from '../../constants/mockData';

interface AuthState {
  currentUser: User | null;
  isAuthenticated: boolean;
  activeRole: UserRole;
  isDarkMode: boolean;
}

const initialState: AuthState = {
  currentUser: null,
  isAuthenticated: false,
  activeRole: 'CUSTOMER',
  isDarkMode: false,
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User>) => {
      state.currentUser = action.payload;
      state.activeRole = action.payload.role;
      state.isAuthenticated = true;
    },
    switchRole: (state, action: PayloadAction<UserRole>) => {
      state.activeRole = action.payload;
      if (action.payload === 'CUSTOMER') {
        state.currentUser = MOCK_USERS.customer;
      } else if (action.payload === 'STAFF') {
        state.currentUser = MOCK_USERS.staff;
      } else if (action.payload === 'ADMIN') {
        state.currentUser = MOCK_USERS.admin;
      }
    },
    toggleDarkMode: (state) => {
      state.isDarkMode = !state.isDarkMode;
    },
    logout: (state) => {
      state.currentUser = null;
      state.isAuthenticated = false;
      state.activeRole = 'CUSTOMER';
    },
  },
});

export const { setUser, switchRole, toggleDarkMode, logout } = authSlice.actions;
export default authSlice.reducer;

