
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface PersonalDetails {
  age: number;
  height: number;
  currentWeight: number;
  targetWeight: number;
  gender: "Male" | "Female" | "Other";
}

interface NutritionGoals {
  dailyCalories: number;
  protein: number;
  carbs: number;
  fat: number;
  dailyWater: number;
}

interface UserState {
  personalDetails: PersonalDetails | null;
  nutritionGoals: NutritionGoals | null;
}

const initialState: UserState = {
  personalDetails: null,
  nutritionGoals: null,
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUserProfile: (
      state,
      action: PayloadAction<{
        personalDetails: PersonalDetails | null;
        nutritionGoals: NutritionGoals | null;
      }>
    ) => {
      state.personalDetails = action.payload.personalDetails;
      state.nutritionGoals = action.payload.nutritionGoals;
    },

    clearUserProfile: (state) => {
      state.personalDetails = null;
      state.nutritionGoals = null;
    },
  },
});

export const { setUserProfile, clearUserProfile } =
  userSlice.actions;

export default userSlice.reducer;
