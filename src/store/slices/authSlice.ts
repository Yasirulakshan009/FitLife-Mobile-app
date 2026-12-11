import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

interface AuthState {
  user: AuthUser | null;
  isCheckingAuth: boolean;
  isLoggedIn: boolean;
}

const initialState: AuthState = {
  user: null,
  isCheckingAuth: true,
  isLoggedIn: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<AuthUser | null>) => {
      state.user = action.payload;
      state.isLoggedIn = action.payload !== null;
    },

    setAuthLoading: (state, action: PayloadAction<boolean>) => {
      state.isCheckingAuth = action.payload;
    },

    logout: (state) => {
      state.user = null;
      state.isLoggedIn = false;
      state.isCheckingAuth = false;
    },
  },
});

export const { setUser, setAuthLoading, logout } = authSlice.actions;

export default authSlice.reducer;
