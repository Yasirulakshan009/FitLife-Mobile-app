export type ScannedFood = {
  name: string;
  quantity: number;
  unit: string;
  calories: number | null;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
  saturatedFat: number | null;
  monounsaturatedFat: number | null;
  polyunsaturatedFat: number | null;
  fiber: number | null;
  sugar: number | null;
  cholesterol: number | null;
  sodium: number | null;
  potassium: number | null;
  source: "ai";
  estimated: boolean;
};

type ScanFoodResponse = {
  success: boolean;
  data?: {
    foods: ScannedFood[];
  };
  message?: string;
};

const API_URL =
  "https://cold-frost-7175fitlife-gemini-api.yasirulakshan009.workers.dev";

export const scanFoodImage = async (
  photoUri: string
): Promise<ScannedFood[]> => {
  const imageResponse = await fetch(photoUri);
  const imageBlob = await imageResponse.blob();

  const reader = new FileReader();

  const imageBase64: string = await new Promise((resolve, reject) => {
    reader.onloadend = () => {
      const result = reader.result;

      if (typeof result !== "string") {
        reject(new Error("Unable to read food image."));
        return;
      }

      resolve(result.split(",")[1]);
    };

    reader.onerror = () => {
      reject(new Error("Image conversion failed."));
    };

    reader.readAsDataURL(imageBlob);
  });

  const mimeType = imageBlob.type || "image/jpeg";

  const response = await fetch(`${API_URL}/scan-food`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      imageBase64,
      mimeType,
    }),
  });

  const result: ScanFoodResponse = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Food scanning failed.");
  }

  if (!Array.isArray(result.data?.foods)) {
    throw new Error("Invalid food scanning response.");
  }

  return result.data.foods;
};
