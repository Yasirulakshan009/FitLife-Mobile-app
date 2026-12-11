
import { configureStore } from "@reduxjs/toolkit";

import authReducer from "./slices/authSlice";
import userReducer from "./slices/userSlice";
import nutritionReducer from "./slices/nutritionSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    user: userReducer,
    nutrition: nutritionReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
