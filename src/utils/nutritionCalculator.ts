export type Gender = "Male" | "Female" | "Other";

export type ActivityLevel =
  | "Sedentary"
  | "Lightly Active"
  | "Moderately Active"
  | "Very Active"
  | "Extremely Active";

export type FitnessGoal =
  | "Lose Weight"
  | "Maintain Weight"
  | "Gain Weight"
  | "Build Muscle"
  | "Improve General Health";

export interface NutritionInput {
  age: number;
  height: number;
  weight: number;
  gender: Gender;
  activity: ActivityLevel;
  goal: FitnessGoal;
}

export interface NutritionGoals {
  bmr: number;
  tdee: number;
  activityFactor: number;
  calorieAdjustment: number;
  dailyCalories: number;
  protein: number;
  proteinFactor: number;
  carbs: number;
  fat: number;
  dailyWater: number;
  baseWater: number;
  extraWater: number;
}

const activityFactors: Record<ActivityLevel, number> = {
  Sedentary: 1.2,
  "Lightly Active": 1.375,
  "Moderately Active": 1.55,
  "Very Active": 1.725,
  "Extremely Active": 1.9,
};

const activityProteinFactors: Record<ActivityLevel, number> = {
  Sedentary: 0.8,
  "Lightly Active": 1.0,
  "Moderately Active": 1.4,
  "Very Active": 1.6,
  "Extremely Active": 1.8,
};

export function calculateNutritionGoals({
  age,
  height,
  weight,
  gender,
  activity,
  goal,
}: NutritionInput): NutritionGoals {
  // 1. Calculate BMR using Mifflin-St Jeor equation
  let genderAdjustment = 0;

  if (gender === "Male") {
    genderAdjustment = 5;
  } else if (gender === "Female") {
    genderAdjustment = -161;
  } else {
    genderAdjustment = -78;
  }

  const bmr = 10 * weight + 6.25 * height - 5 * age + genderAdjustment;

  // 2. Calculate TDEE
  const activityFactor = activityFactors[activity];
  const tdee = bmr * activityFactor;

  // 3. Adjust calories according to the fitness goal
  let calorieAdjustment = 0;

  if (goal === "Lose Weight") {
    calorieAdjustment = -(tdee * 0.15);
  } else if (goal === "Gain Weight" || goal === "Build Muscle") {
    calorieAdjustment = tdee * 0.08;
  }

  const dailyCalories = Math.round(tdee + calorieAdjustment);

  // 4. Calculate protein
  let proteinFactor = activityProteinFactors[activity];

  if (goal === "Lose Weight") {
    proteinFactor = Math.max(proteinFactor, 1.4);
  } else if (goal === "Gain Weight") {
    proteinFactor = Math.max(proteinFactor, 1.6);
  } else if (goal === "Build Muscle") {
    proteinFactor = Math.max(proteinFactor, 1.8);
  } else if (goal === "Maintain Weight") {
    proteinFactor = Math.max(proteinFactor, 1.2);
  } else if (goal === "Improve General Health") {
    proteinFactor = Math.max(proteinFactor, 1.0);
  }

  const protein = Math.round(weight * proteinFactor);

  // 5. Calculate fat (30% of daily calories)
  const fat = Math.round((dailyCalories * 0.3) / 9);

  // 6. Calculate carbohydrates from remaining calories
  const remainingCalories = dailyCalories - protein * 4 - fat * 9;

  const carbs = Math.max(0, Math.round(remainingCalories / 4));

 // 7. Calculate daily water goal

const baseWater = Math.round(weight * 35);

// Additional water based on activity level
const waterActivityExtras: Record<ActivityLevel, number> = {
  Sedentary: 0,
  "Lightly Active": 250,
  "Moderately Active": 500,
  "Very Active": 750,
  "Extremely Active": 1000,
};

const extraWater = waterActivityExtras[activity];

const dailyWater = baseWater + extraWater;

  return {
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    activityFactor,
    calorieAdjustment: Math.round(calorieAdjustment),
    dailyCalories,
    protein,
    proteinFactor,
    carbs,
    fat,
    dailyWater,
    baseWater,
    extraWater,
  };
}
