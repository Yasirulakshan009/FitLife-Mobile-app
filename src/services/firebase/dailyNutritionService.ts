import { auth, db } from "./firebaseConfig";
import {
  doc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  Unsubscribe,
} from "firebase/firestore";
import type { MealFood } from "./mealService";

export type DailyNutritionTotals = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  meals: Record<
    string,
    { calories: number; foods: string[]; isLogged: boolean }
  >;
};

export type DailyWaterIntake = {
  amountMl: number;
  updatedAt: unknown;
};

const MEAL_IDS = ["breakfast", "lunch", "snacks", "dinner"] as const;

const getUserId = () => {
  const user = auth.currentUser;
  if (!user) throw new Error("User is not authenticated.");
  return user.uid;
};

const toNumber = (value: number | null | undefined) =>
  Number.isFinite(Number(value)) ? Number(value) : 0;

const emptyTotals = (): DailyNutritionTotals => ({
  calories: 0,
  protein: 0,
  carbs: 0,
  fat: 0,
  meals: {
    breakfast: { calories: 0, foods: [], isLogged: false },
    lunch: { calories: 0, foods: [], isLogged: false },
    snacks: { calories: 0, foods: [], isLogged: false },
    dinner: { calories: 0, foods: [], isLogged: false },
  },
});

/**
 * Subscribes to the four existing meal documents for one local YYYY-MM-DD date.
 * The meal documents remain the single source of truth; no duplicated totals
 * are written to Firestore.
 */
export const subscribeToDailyNutrition = (
  date: string,
  onChange: (totals: DailyNutritionTotals) => void,
  onError?: (error: Error) => void
): Unsubscribe => {
  const uid = getUserId();
  const current: Record<string, MealFood[]> = {};
  const ready = new Set<string>();

  const publish = () => {
    const totals = emptyTotals();

    for (const mealId of MEAL_IDS) {
      const foods = current[mealId] ?? [];
      let mealCalories = 0;

      foods.forEach((food) => {
        const calories = toNumber(food.calories);
        const protein = toNumber(food.protein);
        const carbs = toNumber(food.carbs);
        const fat = toNumber(food.fat);

        mealCalories += calories;
        totals.calories += calories;
        totals.protein += protein;
        totals.carbs += carbs;
        totals.fat += fat;
      });

      totals.meals[mealId] = {
        calories: Math.round(mealCalories),
        foods: foods.map((food) => food.name),
        isLogged: foods.length > 0,
      };
    }

    onChange({
      calories: Math.round(totals.calories),
      protein: Math.round(totals.protein * 10) / 10,
      carbs: Math.round(totals.carbs * 10) / 10,
      fat: Math.round(totals.fat * 10) / 10,
      meals: totals.meals,
    });
  };

  const unsubscribers = MEAL_IDS.map((mealId) =>
    onSnapshot(
      doc(db, "users", uid, "meals", `${date}_${mealId}`),
      (snapshot) => {
        const foods = snapshot.exists()
          ? ((snapshot.data().foods as MealFood[] | undefined) ?? [])
          : [];
        current[mealId] = foods;
        ready.add(mealId);

        if (ready.size === MEAL_IDS.length) publish();
      },
      (error) => onError?.(error)
    )
  );

  return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
};

const getWaterRef = (date: string) =>
  doc(db, "users", getUserId(), "waterIntake", date);

export const subscribeToWaterIntake = (
  date: string,
  onChange: (water: DailyWaterIntake) => void,
  onError?: (error: Error) => void
): Unsubscribe =>
  onSnapshot(
    getWaterRef(date),
    (snapshot) => {
      const data = snapshot.exists() ? snapshot.data() : {};
      onChange({
        amountMl: Math.max(0, toNumber(data.amountMl)),
        updatedAt: data.updatedAt ?? null,
      });
    },
    (error) => onError?.(error)
  );

/** Adds or removes water in 200 ml steps; transaction prevents lost updates. */
export const changeWaterIntake = async (
  date: string,
  changeMl: number
): Promise<number> => {
  if (!Number.isFinite(changeMl) || changeMl === 0) {
    throw new Error("Water change must be a non-zero number.");
  }

  const waterRef = getWaterRef(date);

  return runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(waterRef);
    const currentAmount = snapshot.exists()
      ? toNumber(snapshot.data().amountMl)
      : 0;
    const nextAmount = Math.max(0, currentAmount + changeMl);

    transaction.set(
      waterRef,
      {
        amountMl: nextAmount,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    return nextAmount;
  });
};
