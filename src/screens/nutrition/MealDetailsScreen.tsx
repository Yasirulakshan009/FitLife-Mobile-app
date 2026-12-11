
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Image,
  ImageSourcePropType,
  StatusBar,
  Modal,
  ActivityIndicator,
  Alert,
} from "react-native";

import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Plus, Zap, ArrowLeft } from "lucide-react-native";

import AddFoodScreen from "./AddFoodScreen";
import FoodDetailsSheet from "./FoodDetailsSheet";

import {
  MealFood,
  subscribeToMeal,
  addFoodToMeal,
  updateMealFood,
  deleteMealFood,
} from "../../services/firebase/mealService";

import type { FoodNutrition } from "../../services/firebase/foodService";

type Props = {
  mealId: string;
  date: string;
  onBack: () => void;
};

type MealInfo = {
  title: string;
  image?: ImageSourcePropType;
};

type FoodItem = {
  id: string;
  name: string;
  detail: string;
  kcal: number | null;
  quantity?: string;
  unit?: string;
};

export const HERO_BODY = 200;
export const HERO_RADIUS = 80;

const TEXT_DARK = "#20233A";
const BLUE = "#5F7CEA";

const meals: Record<string, MealInfo> = {
  breakfast: {
    title: "Breakfast",
    image: require("../../assets/images/meals/photos/breakfast.jpg"),
  },
  lunch: {
    title: "Lunch",
    image: require("../../assets/images/meals/photos/lunch.jpg"),
  },
  snacks: {
    title: "Snacks",
    image: require("../../assets/images/meals/photos/snacks.jpg"),
  },
  dinner: {
    title: "Dinner",
    image: require("../../assets/images/meals/photos/dinner.jpg"),
  },
};

const getFoodDetail = (food: MealFood) =>
  `${food.quantity} ${food.unit}`;

const getNutritionTotal = (
  foods: MealFood[],
  key: keyof Omit<
    MealFood,
    "id" | "name" | "quantity" | "unit" | "source"
  >
): number | null => {
  if (foods.length === 0) return 0;

  const values = foods.map((food) => food[key]);

  if (
    values.some(
      (value) => value === null || value === undefined
    )
  ) {
    return null;
  }

  return foods.reduce<number>(
    (sum, food) => sum + (food[key] ?? 0),
    0
  );
};

const formatValue = (value: number | null, unit: string) => {
  if (value === null) return "Not available";

  return `${Number(value.toFixed(1))} ${unit}`;
};

function Hero({ image }: { image?: ImageSourcePropType }) {
  const insets = useSafeAreaInsets();
  const heroHeight = insets.top + HERO_BODY + HERO_RADIUS;

  return (
    <View style={[styles.hero, { height: heroHeight }]}>
      {image ? (
        <Image source={image} style={styles.heroImage} resizeMode="cover" />
      ) : null}
    </View>
  );
}

export default function MealDetailsScreen({
  mealId,
  date,
  onBack,
}: Props) {
  const meal = meals[mealId] ?? meals.breakfast;
  const insets = useSafeAreaInsets();

  const [foodItems, setFoodItems] = useState<MealFood[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showAddFoodScreen, setShowAddFoodScreen] = useState(false);
  const [selectedFoodId, setSelectedFoodId] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);

    const unsubscribe = subscribeToMeal(
      date,
      mealId,
      (mealRecord) => {
        setFoodItems(mealRecord?.foods ?? []);
        setLoading(false);
      },
      (error) => {
        setLoading(false);
        Alert.alert("Meal Error", error.message);
      }
    );

    return unsubscribe;
  }, [date, mealId]);

  const selectedFood =
    selectedFoodId !== null
      ? foodItems.find((food) => food.id === selectedFoodId) ?? null
      : null;

  const totalKcal = getNutritionTotal(foodItems, "calories");

  const nutritionRows = [
    {
      title: "Energy",
      value: formatValue(
        getNutritionTotal(foodItems, "calories"),
        "kcal"
      ),
      main: true,
    },
    {
      title: "Fat",
      value: formatValue(getNutritionTotal(foodItems, "fat"), "g"),
      main: true,
    },
    {
      title: "Saturated Fat",
      value: formatValue(
        getNutritionTotal(foodItems, "saturatedFat"),
        "g"
      ),
    },
    {
      title: "Monounsaturated Fat",
      value: formatValue(
        getNutritionTotal(foodItems, "monounsaturatedFat"),
        "g"
      ),
    },
    {
      title: "Polyunsaturated Fat",
      value: formatValue(
        getNutritionTotal(foodItems, "polyunsaturatedFat"),
        "g"
      ),
    },
    {
      title: "Protein",
      value: formatValue(getNutritionTotal(foodItems, "protein"), "g"),
      main: true,
    },
    {
      title: "Carbs",
      value: formatValue(getNutritionTotal(foodItems, "carbs"), "g"),
      main: true,
    },
    {
      title: "Dietary Fiber",
      value: formatValue(getNutritionTotal(foodItems, "fiber"), "g"),
    },
    {
      title: "Sugar",
      value: formatValue(getNutritionTotal(foodItems, "sugar"), "g"),
    },
    {
      title: "Other",
      value: "",
      main: true,
    },
    {
      title: "Cholesterol",
      value: formatValue(
        getNutritionTotal(foodItems, "cholesterol"),
        "mg"
      ),
    },
    {
      title: "Sodium",
      value: formatValue(getNutritionTotal(foodItems, "sodium"), "mg"),
    },
    {
      title: "Potassium",
      value: formatValue(
        getNutritionTotal(foodItems, "potassium"),
        "mg"
      ),
    },
  ];

  const formattedDate = new Date(`${date}T12:00:00`).toLocaleDateString(
    "en-US",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );

  const handleAddFood = async (food: {
    name: string;
    quantity: number;
    unit: string;
    nutrition: FoodNutrition;
  }) => {
    const newFood: Omit<MealFood, "id"> = {
      name: food.name,
      quantity: food.quantity,
      unit: food.unit,
      calories: food.nutrition.calories ?? null,
      fat: food.nutrition.fat ?? null,
      saturatedFat: food.nutrition.saturatedFat ?? null,
      monounsaturatedFat:
        food.nutrition.monounsaturatedFat ?? null,
      polyunsaturatedFat:
        food.nutrition.polyunsaturatedFat ?? null,
      protein: food.nutrition.protein ?? null,
      carbs: food.nutrition.carbs ?? null,
      fiber: food.nutrition.fiber ?? null,
      sugar: food.nutrition.sugar ?? null,
      cholesterol: food.nutrition.cholesterol ?? null,
      sodium: food.nutrition.sodium ?? null,
      potassium: food.nutrition.potassium ?? null,
      source: "ai",
    };

    try {
      setSaving(true);
      await addFoodToMeal(date, mealId, newFood);
      setShowAddFoodScreen(false);
    } catch (error) {
      Alert.alert(
        "Add Food Failed",
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteFood = async () => {
    if (!selectedFoodId) return;

    try {
      setSaving(true);

      await deleteMealFood(date, mealId, selectedFoodId);

      setSelectedFoodId(null);
    } catch (error) {
      Alert.alert(
        "Delete Failed",
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateFood = async (
    quantity: string,
    unit: string,
    nutrition: FoodNutrition
  ) => {
    if (!selectedFood) return;

    const newQuantity = Number(quantity);

    if (!Number.isFinite(newQuantity) || newQuantity <= 0) {
      Alert.alert("Invalid Quantity", "Please enter a valid quantity.");
      return;
    }

    const updates: Partial<Omit<MealFood, "id">> = {
      quantity: newQuantity,
      unit,
      calories: nutrition.calories ?? null,
      fat: nutrition.fat ?? null,
      saturatedFat: nutrition.saturatedFat ?? null,
      monounsaturatedFat: nutrition.monounsaturatedFat ?? null,
      polyunsaturatedFat: nutrition.polyunsaturatedFat ?? null,
      protein: nutrition.protein ?? null,
      carbs: nutrition.carbs ?? null,
      fiber: nutrition.fiber ?? null,
      sugar: nutrition.sugar ?? null,
      cholesterol: nutrition.cholesterol ?? null,
      sodium: nutrition.sodium ?? null,
      potassium: nutrition.potassium ?? null,
    };

    try {
      setSaving(true);

      await updateMealFood(
        date,
        mealId,
        selectedFood.id,
        updates
      );

      setSelectedFoodId(null);
    } catch (error) {
      Alert.alert(
        "Update Failed",
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  };

  const selectedFoodForSheet = selectedFood
    ? {
        id: selectedFood.id,
        name: selectedFood.name,
        detail: getFoodDetail(selectedFood),
        kcal: selectedFood.calories,
        quantity: String(selectedFood.quantity),
        unit: selectedFood.unit,
        calories: selectedFood.calories,
        fat: selectedFood.fat,
        saturatedFat: selectedFood.saturatedFat,
        monounsaturatedFat: selectedFood.monounsaturatedFat,
        polyunsaturatedFat: selectedFood.polyunsaturatedFat,
        protein: selectedFood.protein,
        carbs: selectedFood.carbs,
        fiber: selectedFood.fiber,
        sugar: selectedFood.sugar,
        cholesterol: selectedFood.cholesterol,
        sodium: selectedFood.sodium,
        potassium: selectedFood.potassium,
      }
    : null;

  return (
    <Modal
      visible
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onBack}
    >
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" />

        <Pressable
          style={[styles.backButton, { top: insets.top + 12 }]}
          onPress={onBack}
          hitSlop={10}
        >
          <ArrowLeft size={30} color="#FFFFFF" strokeWidth={3} />
        </Pressable>

        <ScrollView
          showsVerticalScrollIndicator={false}
          bounces={false}
          scrollEnabled={!showAddFoodScreen && !selectedFood}
          contentInsetAdjustmentBehavior="never"
        >
          <Hero image={meal.image} />

          <View style={styles.content}>
            <View style={styles.mealHeading}>
              <View>
                <Text style={styles.mealTitle}>{meal.title}</Text>
                <Text style={styles.dateText}>
                  Today, {formattedDate}
                </Text>
              </View>

              <View style={styles.totalCalories}>
                <Zap size={14} color={TEXT_DARK} fill={TEXT_DARK} />
                <Text style={styles.totalCaloriesValue}>
                  {totalKcal === null ? "—" : Math.round(totalKcal)}
                </Text>
                <Text style={styles.totalCaloriesUnit}>kcal</Text>
              </View>
            </View>

            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={BLUE} />
                <Text style={styles.loadingText}>
                  Loading meal foods...
                </Text>
              </View>
            ) : foodItems.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyTitle}>No foods added yet</Text>
                <Text style={styles.emptyText}>
                  Add your first food to this meal.
                </Text>
              </View>
            ) : (
              <View style={styles.foodList}>
                {foodItems.map((item) => (
                  <Pressable
                    key={item.id}
                    style={styles.foodRow}
                    onPress={() => setSelectedFoodId(item.id)}
                  >
                    <View style={styles.foodInfo}>
                      <Text style={styles.foodName}>{item.name}</Text>
                      <Text style={styles.foodDetail}>
                        {getFoodDetail(item)}
                      </Text>
                    </View>

                    <View style={styles.foodRight}>
                      <Text style={styles.foodKcal}>
                        {item.calories === null
                          ? "— kcal"
                          : `${Math.round(item.calories)} kcal`}
                      </Text>
                      <Text style={styles.foodArrow}>›</Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            )}

            <Pressable
              onPress={() => setShowAddFoodScreen(true)}
              style={styles.addFoodShadow}
              disabled={saving}
            >
              <LinearGradient
                colors={["#4A55D6", "#7B97F2"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.addFoodButton}
              >
                <Plus size={19} color="#FFFFFF" strokeWidth={2.5} />
                <Text style={styles.addFoodText}>Add more food</Text>
              </LinearGradient>
            </Pressable>

            <View style={styles.nutritionSection}>
              <Text style={styles.nutritionTitle}>
                Nutrition facts: {meal.title}
              </Text>

              {nutritionRows.map((item) => (
                <View
                  key={item.title}
                  style={[
                    styles.nutritionRow,
                    item.main && styles.mainNutritionRow,
                  ]}
                >
                  <Text
                    style={[
                      styles.nutritionLabel,
                      item.main && styles.mainNutritionLabel,
                    ]}
                  >
                    {item.title}
                  </Text>

                  <Text
                    style={[
                      styles.nutritionValue,
                      item.main && styles.mainNutritionValue,
                    ]}
                  >
                    {item.value}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </ScrollView>

        {showAddFoodScreen && (
          <AddFoodScreen
            mealTitle={meal.title}
            onBack={() => setShowAddFoodScreen(false)}
            onAddFood={handleAddFood}
          />
        )}

        {selectedFoodForSheet && (
          <FoodDetailsSheet
            key={selectedFoodForSheet.id}
            food={selectedFoodForSheet}
            onClose={() => setSelectedFoodId(null)}
            onDelete={handleDeleteFood}
            onUpdate={handleUpdateFood}
          />
        )}

        {saving && (
          <View style={styles.savingOverlay}>
            <ActivityIndicator size="large" color="#FFFFFF" />
            <Text style={styles.savingText}>Saving changes...</Text>
          </View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
  },
  backButton: {
    position: "absolute",
    left: 18,
    width: 45,
    height: 45,
    borderRadius: 14,
    backgroundColor: "rgba(0,0,0,0.35)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 100,
    elevation: 100,
  },
  hero: {
    backgroundColor: "#000000",
    overflow: "hidden",
  },
  heroImage: {
    width: "100%",
    height: "100%",
    alignSelf: "center",
  },
  content: {
    marginTop: -HERO_RADIUS,
    backgroundColor: "#FFFFFF",
    borderTopRightRadius: HERO_RADIUS,
    paddingHorizontal: 22,
    paddingTop: 34,
    paddingBottom: 40,
  },
  mealHeading: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  mealTitle: {
    fontFamily: "Outfit_700Bold",
    fontSize: 35,
    color: TEXT_DARK,
  },
  dateText: {
    fontFamily: "Outfit_400Regular",
    fontSize: 13,
    color: "#8A8FA5",
    marginTop: 2,
  },
  totalCalories: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 4,
  },
  totalCaloriesValue: {
    fontFamily: "Outfit_700Bold",
    fontSize: 25,
    color: TEXT_DARK,
  },
  totalCaloriesUnit: {
    fontFamily: "Outfit_500Medium",
    fontSize: 13,
    color: "#8A8FA5",
  },
  foodList: {
    marginBottom: 10,
  },
  foodRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 15,
    borderBottomWidth: 2,
    borderBottomColor: "#EEF0F6",
  },
  foodInfo: {
    flex: 1,
  },
  foodName: {
    fontFamily: "Outfit_500Medium",
    fontSize: 17,
    color: TEXT_DARK,
  },
  foodDetail: {
    fontFamily: "Outfit_500Medium",
    fontSize: 13,
    color: "#9DA2B5",
    marginTop: 2,
  },
  foodRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  foodKcal: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 16,
    color: BLUE,
  },
  foodArrow: {
    fontSize: 25,
    color: "#A6AABC",
  },
  addFoodShadow: {
    alignSelf: "center",
    marginVertical: 25,
    borderRadius: 26,
    elevation: 5,
    shadowColor: "#4A55D6",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 9,
  },
  addFoodButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 28,
    paddingVertical: 13,
    borderRadius: 26,
  },
  addFoodText: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 15,
    color: "#FFFFFF",
  },
  nutritionSection: {
    marginTop: 4,
  },
  nutritionTitle: {
    fontFamily: "Outfit_700Bold",
    fontSize: 18,
    color: TEXT_DARK,
    marginBottom: 12,
  },
  nutritionRow: {
    minHeight: 36,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F5",
  },
  mainNutritionRow: {
    backgroundColor: "#EFEFFF",
    borderBottomWidth: 0,
    marginTop: 3,
    borderRadius: 5,
  },
  nutritionLabel: {
    fontFamily: "Outfit_500Medium",
    fontSize: 14,
    color: "#85899C",
  },
  mainNutritionLabel: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 15,
    color: "#252B62",
  },
  nutritionValue: {
    fontFamily: "Outfit_500Medium",
    fontSize: 13,
    color: "#85899C",
    flexShrink: 1,
    textAlign: "right",
  },
  mainNutritionValue: {
    fontFamily: "Outfit_700Bold",
    fontSize: 14,
    color: "#252B62",
  },
  loadingContainer: {
    alignItems: "center",
    paddingVertical: 35,
    gap: 10,
  },
  loadingText: {
    fontFamily: "Outfit_400Regular",
    fontSize: 14,
    color: "#85899C",
  },
  emptyContainer: {
    alignItems: "center",
    paddingVertical: 30,
  },
  emptyTitle: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 17,
    color: TEXT_DARK,
  },
  emptyText: {
    fontFamily: "Outfit_400Regular",
    fontSize: 13,
    color: "#8A8FA5",
    marginTop: 5,
  },
  savingOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(32,35,58,0.45)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 200,
    gap: 12,
  },
  savingText: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 15,
    color: "#FFFFFF",
  },
});
