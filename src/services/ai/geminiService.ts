
import { FoodNutrition } from "../firebase/foodService";

const API_URL =
  "https://cold-frost-7175fitlife-gemini-api.yasirulakshan009.workers.dev";

export type NutritionEstimate = FoodNutrition & {
  name: string;
  quantity: number;
  unit: string;
  source: "ai";
  estimated: boolean;
};

type GeminiResponse = {
  success: boolean;
  data?: {
    name: string;
    quantity: number;
    unit: string;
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
    estimated: boolean;
  };
  message?: string;
};

export type MealRecommendation = {
  name: string;
  category: "Breakfast" | "Lunch" | "Dinner" | "Snacks";
  time: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  ingredients: string[];
  reason: string;
};

export type MealRecommendationRequest = {
  dailyCalories: number;
  dailyProtein: number;
  consumedCalories: number;
  consumedProtein: number;
};

type MealRecommendationResponse = {
  success: boolean;
  data?: {
    remainingCalories: number;
    remainingProtein: number;
    meals: MealRecommendation[];
    message?: string;
  };
  message?: string;
};

export const estimateFoodNutrition = async (
  foodName: string,
  quantity: number,
  unit: string
): Promise<NutritionEstimate> => {
  const response = await fetch(`${API_URL}/nutrition`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      foodName,
      quantity,
      unit,
    }),
  });

  const result: GeminiResponse = await response.json();

  if (!response.ok || !result.success || !result.data) {
    throw new Error(result.message || "Unable to calculate nutrition.");
  }

  const data = result.data;

  return {
    name: foodName.trim(),
    quantity,
    unit,

    calories: data.calories,
    fat: data.fat,
    saturatedFat: data.saturatedFat,
    monounsaturatedFat: data.monounsaturatedFat,
    polyunsaturatedFat: data.polyunsaturatedFat,
    protein: data.protein,
    carbs: data.carbs,
    fiber: data.fiber,
    sugar: data.sugar,
    cholesterol: data.cholesterol,
    sodium: data.sodium,
    potassium: data.potassium,

    source: "ai",
    estimated: data.estimated,
  };
};

export const getMealRecommendations = async (
  nutrition: MealRecommendationRequest
): Promise<MealRecommendationResponse["data"]> => {
  const response = await fetch(`${API_URL}/meal-recommendations`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(nutrition),
  });

  const result: MealRecommendationResponse = await response.json();

  if (!response.ok || !result.success || !result.data) {
    throw new Error(
      result.message || "Unable to generate meal recommendations."
    );
  }

  return result.data;
};
