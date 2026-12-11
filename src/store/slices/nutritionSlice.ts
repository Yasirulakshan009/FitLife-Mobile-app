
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

export interface DailyNutritionEntry extends FoodNutrition {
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

interface DailyNutritionState extends DailyNutritionEntry {
  byDate: Record<string, DailyNutritionEntry>;
}

interface DailyNutritionPayload {
  dateKey: string;
  totals: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    meals: Record<
      string,
      {
        calories: number;
        foods: string[];
        isLogged: boolean;
      }
    >;
  };
}

interface WaterPayload {
  dateKey: string;
  amount: number;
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
  byDate: {},
};

const createEmptyEntry = (): DailyNutritionEntry => ({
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
});

const nutritionSlice = createSlice({
  name: "nutrition",
  initialState,

  reducers: {
    setDailyNutrition: (
      state,
      action: PayloadAction<
        FoodNutrition & {
          meals: DailyNutritionEntry["meals"];
        }
      >
    ) => {
      Object.assign(state, action.payload);
    },

    setDailyNutritionForDate: (
      state,
      action: PayloadAction<DailyNutritionPayload>
    ) => {
      const { dateKey, totals } = action.payload;

      const previous = state.byDate[dateKey] ?? createEmptyEntry();

      state.byDate[dateKey] = {
        ...previous,
        calories: totals.calories,
        protein: totals.protein,
        carbs: totals.carbs,
        fat: totals.fat,
        meals: totals.meals,
      };
    },

    setConsumedWaterForDate: (
      state,
      action: PayloadAction<WaterPayload>
    ) => {
      const { dateKey, amount } = action.payload;

      const previous = state.byDate[dateKey] ?? createEmptyEntry();

      state.byDate[dateKey] = {
        ...previous,
        consumedWater: amount,
      };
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
      state.byDate = {};
    },
  },
});

export const {
  setDailyNutrition,
  setDailyNutritionForDate,
  setConsumedWater,
  setConsumedWaterForDate,
  resetDailyNutrition,
} = nutritionSlice.actions;

export default nutritionSlice.reducer;
