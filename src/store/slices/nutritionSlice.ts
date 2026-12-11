
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface FoodNutrition {
  calories: number | null;
  fat: number | null;
  saturatedFat: number | null;
  monounsaturatedFat: number | null;
  polyunsaturatedFat: number | null;
  protein: number | null;
  carbs: number | null;
  fiber: number | null;
  sugar: number | null;
  cholesterol: number | null;
  sodium: number | null;
  potassium: number | null;
}

export interface DailyNutritionState extends FoodNutrition {
  meals: Record<
    string,
    {
      calories: number | null;
      foods: string[];
      isLogged: boolean;
    }
  >;
  consumedWater: number;
}

const initialState: DailyNutritionState = {
  calories: 0,
  fat: 0,
  saturatedFat: 0,
  monounsaturatedFat: 0,
  polyunsaturatedFat: 0,
  protein: 0,
  carbs: 0,
  fiber: 0,
  sugar: 0,
  cholesterol: 0,
  sodium: 0,
  potassium: 0,

  meals: {},
  consumedWater: 0,
};

const nutritionSlice = createSlice({
  name: "nutrition",
  initialState,
  reducers: {
    setDailyNutrition: (
      state,
      action: PayloadAction<FoodNutrition & {
        meals: DailyNutritionState["meals"];
      }>
    ) => {
      state.calories = action.payload.calories;
      state.fat = action.payload.fat;
      state.saturatedFat = action.payload.saturatedFat;
      state.monounsaturatedFat = action.payload.monounsaturatedFat;
      state.polyunsaturatedFat = action.payload.polyunsaturatedFat;
      state.protein = action.payload.protein;
      state.carbs = action.payload.carbs;
      state.fiber = action.payload.fiber;
      state.sugar = action.payload.sugar;
      state.cholesterol = action.payload.cholesterol;
      state.sodium = action.payload.sodium;
      state.potassium = action.payload.potassium;

      state.meals = action.payload.meals;
    },

    setConsumedWater: (state, action: PayloadAction<number>) => {
      state.consumedWater = action.payload;
    },

    resetDailyNutrition: (state) => {
      state.calories = 0;
      state.fat = 0;
      state.saturatedFat = 0;
      state.monounsaturatedFat = 0;
      state.polyunsaturatedFat = 0;
      state.protein = 0;
      state.carbs = 0;
      state.fiber = 0;
      state.sugar = 0;
      state.cholesterol = 0;
      state.sodium = 0;
      state.potassium = 0;

      state.meals = {};
      state.consumedWater = 0;
    },
  },
});

export const {
  setDailyNutrition,
  setConsumedWater,
  resetDailyNutrition,
} = nutritionSlice.actions;

export default nutritionSlice.reducer;
