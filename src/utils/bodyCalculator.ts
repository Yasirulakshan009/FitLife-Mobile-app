export function calculateBMI(weight: number, height: number): number {
  const heightInMeters = height / 100;

  return Number((weight / (heightInMeters * heightInMeters)).toFixed(1));
}

export function getBMICategory(bmi: number): string {
  if (bmi < 18.5) {
    return "Underweight";
  } else if (bmi < 25) {
    return "Normal Weight";
  } else if (bmi < 30) {
    return "Overweight";
  } else {
    return "Obese";
  }
}

export function calculateBodyFat(
  bmi: number,
  age: number,
  gender: "Male" | "Female" | "Other"
): number {
  let genderValue = 0;

  if (gender === "Male") {
    genderValue = 1;
  } else if (gender === "Female") {
    genderValue = 0;
  } else {
    genderValue = 0.5;
  }

  const bodyFat = 1.2 * bmi + 0.23 * age - 10.8 * genderValue - 5.4;

  return Number(Math.max(0, bodyFat).toFixed(1));
}
