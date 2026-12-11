
import { auth, db } from "./firebaseConfig";
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
  collection,
  getDocs,
  orderBy,
  query,
  startAt,
  endAt,
} from "firebase/firestore";

export type FoodNutrition = {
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
};

export type SavedFood = FoodNutrition & {
  id: string;
  name: string;
  normalizedName: string;
  baseQuantity: number;
  baseUnit: string;
  source: "ai";
  createdAt?: unknown;
  updatedAt?: unknown;
};

const getUserId = () => {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("User is not authenticated.");
  }

  return user.uid;
};

const normalizeFoodName = (name: string) =>
  name.trim().toLowerCase().replace(/\s+/g, " ");

const getFoodId = (name: string) =>
  encodeURIComponent(normalizeFoodName(name));

const getFoodRef = (name: string) => {
  const uid = getUserId();
  const foodId = getFoodId(name);

  return doc(db, "users", uid, "foods", foodId);
};

export const getSavedFood = async (
  name: string
): Promise<SavedFood | null> => {
  const foodRef = getFoodRef(name);
  const snapshot = await getDoc(foodRef);

  if (!snapshot.exists()) {
    return null;
  }

  return {
    id: snapshot.id,
    ...(snapshot.data() as Omit<SavedFood, "id">),
  };
};

export const saveFoodToDatabase = async (
  name: string,
  quantity: number,
  unit: string,
  nutrition: FoodNutrition
) => {
  if (!name.trim()) {
    throw new Error("Food name is required.");
  }

  if (!Number.isFinite(quantity) || quantity <= 0) {
    throw new Error("Invalid food quantity.");
  }

  const foodRef = getFoodRef(name);
  const existingFood = await getDoc(foodRef);

  const divide = (value: number | null) =>
    value === null
      ? null
      : Number((value / quantity).toFixed(2));

  const foodData: Omit<SavedFood, "id"> = {
    name: name.trim(),
    normalizedName: normalizeFoodName(name),
    baseQuantity: 1,
    baseUnit: unit,

    calories: divide(nutrition.calories),
    fat: divide(nutrition.fat),
    saturatedFat: divide(nutrition.saturatedFat),
    monounsaturatedFat: divide(nutrition.monounsaturatedFat),
    polyunsaturatedFat: divide(nutrition.polyunsaturatedFat),
    protein: divide(nutrition.protein),
    carbs: divide(nutrition.carbs),
    fiber: divide(nutrition.fiber),
    sugar: divide(nutrition.sugar),
    cholesterol: divide(nutrition.cholesterol),
    sodium: divide(nutrition.sodium),
    potassium: divide(nutrition.potassium),

    source: "ai",
    updatedAt: serverTimestamp(),
    ...(existingFood.exists()
      ? {}
      : { createdAt: serverTimestamp() }),
  };

  await setDoc(foodRef, foodData, { merge: true });

  return getFoodId(name);
};

export const calculateFoodNutrition = (
  food: SavedFood,
  quantity: number
): FoodNutrition => {
  const multiply = (value: number | null) =>
    value === null
      ? null
      : Number((value * quantity).toFixed(2));

  return {
    calories: multiply(food.calories),
    fat: multiply(food.fat),
    saturatedFat: multiply(food.saturatedFat),
    monounsaturatedFat: multiply(food.monounsaturatedFat),
    polyunsaturatedFat: multiply(food.polyunsaturatedFat),
    protein: multiply(food.protein),
    carbs: multiply(food.carbs),
    fiber: multiply(food.fiber),
    sugar: multiply(food.sugar),
    cholesterol: multiply(food.cholesterol),
    sodium: multiply(food.sodium),
    potassium: multiply(food.potassium),
  };
};

export const searchSavedFoods = async (
    searchText: string
  ): Promise<SavedFood[]> => {
    const user = auth.currentUser;
  
    if (!user) {
      throw new Error("User is not authenticated.");
    }
  
    const search = searchText.trim().toLowerCase();
  
    if (!search) {
      return [];
    }
  
    const foodsRef = collection(db, "users", user.uid, "foods");
  
    const foodsQuery = query(
      foodsRef,
      orderBy("normalizedName"),
      startAt(search),
      endAt(search + "\uf8ff")
    );
  
    const snapshot = await getDocs(foodsQuery);
  
    return snapshot.docs.map((item) => ({
      id: item.id,
      ...item.data(),
    })) as SavedFood[];
  };