
import { auth, db } from "./firebaseConfig";
import {
  collection,
  doc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
} from "firebase/firestore";

export type MealFood = {
  id: string;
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

  source?: "sri-lankan-db" | "international-api" | "ai";
};

export type MealRecord = {
  id: string;
  mealId: string;
  date: string;
  foods: MealFood[];
  updatedAt?: unknown;
};

const getMealRef = (date: string, mealId: string) => {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("User is not authenticated.");
  }

  return doc(db, "users", user.uid, "meals", `${date}_${mealId}`);
};

export const subscribeToMeal = (
  date: string,
  mealId: string,
  onChange: (meal: MealRecord | null) => void,
  onError?: (error: Error) => void
) => {
  const mealRef = getMealRef(date, mealId);

  return onSnapshot(
    mealRef,
    (snapshot) => {
      if (!snapshot.exists()) {
        onChange(null);
        return;
      }

      onChange({
        id: snapshot.id,
        ...(snapshot.data() as Omit<MealRecord, "id">),
      });
    },
    (error) => onError?.(error)
  );
};

export const addFoodToMeal = async (
  date: string,
  mealId: string,
  food: Omit<MealFood, "id">
) => {
  const mealRef = getMealRef(date, mealId);
  const foodId = doc(collection(db, "_foodIds")).id;

  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(mealRef);

    const currentFoods = snapshot.exists()
      ? (snapshot.data().foods as MealFood[]) || []
      : [];

    transaction.set(
      mealRef,
      {
        mealId,
        date,
        foods: [...currentFoods, { ...food, id: foodId }],
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  });

  return foodId;
};

export const updateMealFood = async (
  date: string,
  mealId: string,
  foodId: string,
  updates: Partial<Omit<MealFood, "id">>
) => {
  const mealRef = getMealRef(date, mealId);

  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(mealRef);

    if (!snapshot.exists()) {
      throw new Error("Meal not found.");
    }

    const foods = (snapshot.data().foods as MealFood[]) || [];

    const updatedFoods = foods.map((food) =>
      food.id === foodId ? { ...food, ...updates } : food
    );

    transaction.update(mealRef, {
      foods: updatedFoods,
      updatedAt: serverTimestamp(),
    });
  });
};

export const deleteMealFood = async (
  date: string,
  mealId: string,
  foodId: string
) => {
  const mealRef = getMealRef(date, mealId);

  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(mealRef);

    if (!snapshot.exists()) {
      return;
    }

    const foods = (snapshot.data().foods as MealFood[]) || [];

    const updatedFoods = foods.filter(
      (food) => food.id !== foodId
    );

    transaction.update(mealRef, {
      foods: updatedFoods,
      updatedAt: serverTimestamp(),
    });
  });
};
