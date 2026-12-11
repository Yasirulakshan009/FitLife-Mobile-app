import React, { useCallback, useEffect, useState } from "react";

import {
  View,
  Text,
  Image,
  ScrollView,
  Pressable,
  StyleSheet,
  StatusBar,
  Alert,
  ActivityIndicator,
} from "react-native";

import { useNavigation, useRoute } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  ArrowLeft,
  Camera,
  Check,
  ScanLine,
  RefreshCw,
} from "lucide-react-native";

import { Colors } from "../../theme/colors";
import GlassCard from "../../components/cards/GlassCard";

import {
  scanFoodImage,
  ScannedFood,
} from "../../services/ai/foodScannerService";

import { addFoodToMeal } from "../../services/firebase/mealService";

const PRIMARY = Colors.light.primary;
const BACKGROUND = Colors.light.background;
const TEXT_DARK = "#20233A";
const TEXT_MUTED = "#737B94";

const mealTypes = [
  { id: "breakfast", title: "Breakfast" },
  { id: "lunch", title: "Lunch" },
  { id: "snacks", title: "Snacks" },
  { id: "dinner", title: "Dinner" },
];

const macros = [
  {
    label: "PROTEIN",
    image: require("../../assets/images/nutrition/calories.webp"),
    key: "protein" as const,
  },
  {
    label: "CARBS",
    image: require("../../assets/images/nutrition/calories.webp"),
    key: "carbs" as const,
  },
  {
    label: "FAT",
    image: require("../../assets/images/nutrition/calories.webp"),
    key: "fat" as const,
  },
];

const getTodayDate = () => {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getTotal = (foods: ScannedFood[], key: keyof ScannedFood): number => {
  return foods.reduce((total, food) => {
    const value = food[key];

    return (
      total + (typeof value === "number" && Number.isFinite(value) ? value : 0)
    );
  }, 0);
};

const formatValue = (value: number) => {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
};

export default function FoodDetailsScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const insets = useSafeAreaInsets();

  const { photoUri } = route.params ?? {};

  const [selectedMeal, setSelectedMeal] = useState("lunch");

  const [scannedFoods, setScannedFoods] = useState<ScannedFood[]>([]);
  const [isScanning, setIsScanning] = useState(true);
  const [scanError, setScanError] = useState<string | null>(null);

  const [isSaving, setIsSaving] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const analyzeFood = useCallback(async () => {
    if (!photoUri) {
      setScanError("Food photo was not found.");
      setIsScanning(false);
      return;
    }

    try {
      setIsScanning(true);
      setScanError(null);
      setScannedFoods([]);

      const foods = await scanFoodImage(photoUri);

      if (foods.length === 0) {
        setScanError("No food items were detected in this photo.");
        return;
      }

      setScannedFoods(foods);
    } catch (error) {
      console.error("Food scanning error:", error);

      setScanError(
        error instanceof Error
          ? error.message
          : "Unable to analyze this food photo."
      );
    } finally {
      setIsScanning(false);
    }
  }, [photoUri]);

  useEffect(() => {
    analyzeFood();
  }, [analyzeFood, retryCount]);

  const totalCalories = getTotal(scannedFoods, "calories");
  const totalProtein = getTotal(scannedFoods, "protein");
  const totalCarbs = getTotal(scannedFoods, "carbs");
  const totalFat = getTotal(scannedFoods, "fat");

  const totals = {
    protein: totalProtein,
    carbs: totalCarbs,
    fat: totalFat,
  };

  const handleSaveMeal = async () => {
    if (scannedFoods.length === 0) {
      Alert.alert("No Foods Found", "Please scan a food photo first.");
      return;
    }

    try {
      setIsSaving(true);

      const today = getTodayDate();

      for (const food of scannedFoods) {
        await addFoodToMeal(today, selectedMeal, {
          name: food.name,
          quantity: food.quantity,
          unit: food.unit,

          calories: food.calories,
          protein: food.protein,
          carbs: food.carbs,
          fat: food.fat,

          saturatedFat: food.saturatedFat,
          monounsaturatedFat: food.monounsaturatedFat,
          polyunsaturatedFat: food.polyunsaturatedFat,

          fiber: food.fiber,
          sugar: food.sugar,
          cholesterol: food.cholesterol,
          sodium: food.sodium,
          potassium: food.potassium,

          source: "ai",
        });
      }

      Alert.alert(
        "Meal Saved!",
        "Your food and nutrition details have been saved successfully.",
        [
          {
            text: "OK",
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      console.error("Save meal error:", error);

      Alert.alert("Save Failed", "Unable to save your meal. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleChooseAnotherPhoto = () => {
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={[styles.fixedHeader, { paddingTop: insets.top + 8 }]}>
        <Pressable
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.pressed,
          ]}
          onPress={() => navigation.goBack()}
        >
          <ArrowLeft size={22} color={TEXT_DARK} strokeWidth={2.5} />
        </Pressable>

        <View style={styles.headerTitle}>
          <ScanLine size={16} color={PRIMARY} />
          <Text style={styles.headerText}>FOOD SCAN</Text>
        </View>

        <View style={styles.headerSpace} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        bounces={false}
        contentContainerStyle={{
          paddingBottom: insets.bottom + 25,
        }}
      >
        <View style={styles.photoContainer}>
          {photoUri ? (
            <Image
              source={{ uri: photoUri }}
              style={styles.photo}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.photoPlaceholder}>
              <Camera size={38} color={PRIMARY} />
              <Text style={styles.placeholderText}>Food Photo</Text>
            </View>
          )}

          <View style={styles.photoBadge}>
            <ScanLine size={13} color="#FFFFFF" />
            <Text style={styles.photoBadgeText}>FOOD PHOTO</Text>
          </View>
        </View>

        <View style={styles.nutritionCardWrapper}>
          <GlassCard style={styles.nutritionCard}>
            <View style={styles.cardContent}>
              <View style={styles.foodHeader}>
                <Text style={styles.sectionTitle}>Detected Foods</Text>

                <View style={styles.countBadge}>
                  <Text style={styles.countText}>
                    {isScanning ? "..." : `${scannedFoods.length} items`}
                  </Text>
                </View>
              </View>

              {isScanning ? (
                <View style={styles.statusContainer}>
                  <ActivityIndicator size="large" color={PRIMARY} />
                  <Text style={styles.statusTitle}>Analyzing Your Food</Text>
                  <Text style={styles.statusDescription}>
                    AI is identifying food items and calculating nutrition.
                  </Text>
                </View>
              ) : scanError ? (
                <View style={styles.errorContainer}>
                  <Text style={styles.errorTitle}>Analysis Unavailable</Text>

                  <Text style={styles.errorDescription}>{scanError}</Text>

                  <Pressable
                    style={styles.retryButton}
                    onPress={() => setRetryCount((value) => value + 1)}
                  >
                    <RefreshCw size={15} color="#FFFFFF" />
                    <Text style={styles.retryText}>Try Again</Text>
                  </Pressable>
                </View>
              ) : (
                <>
                  <View style={styles.foodList}>
                    {scannedFoods.map((food, index) => (
                      <View key={`${food.name}-${index}`}>
                        <View style={styles.foodRow}>
                          <View style={styles.foodDot} />

                          <Text style={styles.foodName}>{food.name}</Text>

                          <Text style={styles.foodAmount}>
                            {formatValue(food.quantity)} {food.unit}
                          </Text>
                        </View>

                        {index !== scannedFoods.length - 1 && (
                          <View style={styles.foodDivider} />
                        )}
                      </View>
                    ))}
                  </View>

                  <View style={styles.calorieBlock}>
                    <View style={styles.calorieRow}>
                      <Image
                        source={require("../../assets/images/nutrition/calories.webp")}
                        style={styles.calorieImage}
                        resizeMode="contain"
                      />

                      <Text style={styles.calorieValue}>
                        {formatValue(totalCalories)}
                      </Text>

                      <Text style={styles.calorieUnit}>kcal</Text>
                    </View>

                    <Text style={styles.calorieLabel}>Total Calories</Text>
                  </View>

                  <View style={styles.macroRow}>
                    {macros.map(({ label, image, key }) => (
                      <View key={label} style={styles.macroItem}>
                        <Image
                          source={image}
                          style={styles.macroImage}
                          resizeMode="contain"
                        />

                        <Text style={styles.macroValue}>
                          {formatValue(totals[key])}g
                        </Text>

                        <Text style={styles.macroLabel}>{label}</Text>
                      </View>
                    ))}
                  </View>

                  <Text style={styles.estimatedNote}>
                    * Nutrition values are AI estimates based on the photo.
                    Actual values may vary.
                  </Text>
                </>
              )}
            </View>
          </GlassCard>
        </View>

        <View style={styles.categorySection}>
          <View style={styles.categoryHeader}>
            <Text style={styles.sectionTitle}>Meal Category</Text>
            <Text style={styles.hintText}>Choose one</Text>
          </View>

          <View style={styles.mealGrid}>
            {mealTypes.map(({ id, title }) => {
              const isSelected = selectedMeal === id;

              return (
                <Pressable
                  key={id}
                  onPress={() => setSelectedMeal(id)}
                  style={({ pressed }) => [
                    styles.mealButton,
                    isSelected && styles.selectedMealButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text
                    style={[
                      styles.mealText,
                      isSelected && styles.selectedMealText,
                    ]}
                  >
                    {title}
                  </Text>

                  {isSelected && (
                    <View style={styles.checkCircle}>
                      <Check size={13} color="#FFFFFF" strokeWidth={3} />
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.buttonSection}>
          <Pressable
            disabled={isScanning || isSaving || scannedFoods.length === 0}
            onPress={handleSaveMeal}
            style={({ pressed }) => [
              styles.saveButton,
              (isScanning || isSaving || scannedFoods.length === 0) &&
                styles.disabledButton,
              pressed && styles.pressed,
            ]}
          >
            {isSaving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Check size={19} color="#FFFFFF" strokeWidth={2.8} />
            )}

            <Text style={styles.saveButtonText}>
              {isSaving ? "Saving Meal..." : "Save Meal"}
            </Text>
          </Pressable>

          <Pressable
            onPress={handleChooseAnotherPhoto}
            style={({ pressed }) => [
              styles.chooseButton,
              pressed && styles.pressed,
            ]}
          >
            <Camera size={18} color={PRIMARY} />

            <Text style={styles.chooseButtonText}>Choose Another Photo</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BACKGROUND,
  },

  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.985 }],
  },

  fixedHeader: {
    paddingHorizontal: 22,
    paddingBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: BACKGROUND,
    zIndex: 10,
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  headerTitle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  headerText: {
    fontSize: 11,
    letterSpacing: 1.2,
    fontFamily: "Outfit_700Bold",
    color: PRIMARY,
  },

  headerSpace: {
    width: 42,
  },

  photoContainer: {
    width: "100%",
    height: 300,
    backgroundColor: "#DDE2F5",
    position: "relative",
  },

  photo: {
    width: "100%",
    height: "100%",
  },

  photoPlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },

  placeholderText: {
    fontSize: 14,
    fontFamily: "Outfit_600SemiBold",
    color: TEXT_MUTED,
  },

  photoBadge: {
    position: "absolute",
    top: 16,
    right: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(32,35,58,0.72)",
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 10,
  },

  photoBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    letterSpacing: 0.8,
    fontFamily: "Outfit_700Bold",
  },

  nutritionCardWrapper: {
    marginHorizontal: 17,
    marginTop: -65,
    zIndex: 2,
  },

  nutritionCard: {
    borderRadius: 25,
    padding: 0,
  },

  cardContent: {
    paddingHorizontal: 17,
    paddingTop: 19,
    paddingBottom: 17,
  },

  sectionTitle: {
    fontSize: 20,
    fontFamily: "Outfit_700Bold",
    color: TEXT_DARK,
  },

  foodHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },

  countBadge: {
    backgroundColor: "#E5E9FF",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
  },

  countText: {
    fontSize: 12,
    fontFamily: "Outfit_700Bold",
    color: PRIMARY,
  },

  foodList: {
    backgroundColor: "#F1F3FC",
    borderRadius: 14,
    paddingHorizontal: 13,
    paddingVertical: 5,
    marginBottom: 17,
  },

  foodRow: {
    minHeight: 37,
    flexDirection: "row",
    alignItems: "center",
  },

  foodDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: PRIMARY,
    marginRight: 10,
  },

  foodName: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Outfit_600SemiBold",
    color: TEXT_DARK,
  },

  foodAmount: {
    fontSize: 14,
    fontFamily: "Outfit_600SemiBold",
    color: "#5365C8",
  },

  foodDivider: {
    height: 1,
    backgroundColor: "#DDE1F1",
  },

  calorieBlock: {
    alignItems: "center",
    paddingBottom: 13,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E5F0",
  },

  calorieRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  calorieImage: {
    width: 38,
    height: 38,
  },

  calorieValue: {
    fontSize: 38,
    lineHeight: 45,
    fontFamily: "Outfit_700Bold",
    color: TEXT_DARK,
  },

  calorieUnit: {
    fontSize: 13,
    fontFamily: "Outfit_600SemiBold",
    color: TEXT_MUTED,
    marginTop: 10,
  },

  calorieLabel: {
    fontSize: 12,
    fontFamily: "Outfit_600SemiBold",
    color: TEXT_MUTED,
    marginTop: 1,
  },

  macroRow: {
    flexDirection: "row",
    marginTop: 13,
  },

  macroItem: {
    flex: 1,
    alignItems: "center",
  },

  macroImage: {
    width: 30,
    height: 30,
    marginBottom: 3,
  },

  macroValue: {
    fontSize: 20,
    fontFamily: "Outfit_700Bold",
    color: TEXT_DARK,
  },

  macroLabel: {
    fontSize: 10,
    letterSpacing: 0.7,
    fontFamily: "Outfit_600SemiBold",
    color: TEXT_MUTED,
    marginTop: 2,
  },

  estimatedNote: {
    fontSize: 11,
    lineHeight: 17,
    fontFamily: "Outfit_400Regular",
    color: TEXT_MUTED,
    marginTop: 12,
  },

  statusContainer: {
    minHeight: 170,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 15,
    gap: 10,
  },

  statusTitle: {
    fontSize: 16,
    fontFamily: "Outfit_700Bold",
    color: TEXT_DARK,
  },

  statusDescription: {
    fontSize: 12,
    lineHeight: 18,
    fontFamily: "Outfit_400Regular",
    color: TEXT_MUTED,
    textAlign: "center",
  },

  errorContainer: {
    minHeight: 170,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    gap: 9,
  },

  errorTitle: {
    fontSize: 16,
    fontFamily: "Outfit_700Bold",
    color: TEXT_DARK,
  },

  errorDescription: {
    fontSize: 12,
    lineHeight: 18,
    fontFamily: "Outfit_400Regular",
    color: TEXT_MUTED,
    textAlign: "center",
  },

  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    backgroundColor: PRIMARY,
    paddingHorizontal: 17,
    paddingVertical: 9,
    borderRadius: 11,
    marginTop: 4,
  },

  retryText: {
    fontSize: 12,
    fontFamily: "Outfit_700Bold",
    color: "#FFFFFF",
  },

  categorySection: {
    marginHorizontal: 19,
    marginTop: 21,
  },

  categoryHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 11,
  },

  hintText: {
    fontSize: 11,
    fontFamily: "Outfit_500Medium",
    color: TEXT_MUTED,
  },

  mealGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 9,
  },

  mealButton: {
    width: "48.5%",
    height: 47,
    paddingHorizontal: 13,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    borderWidth: 1.2,
    borderColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: "#8992B8",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.09,
    shadowRadius: 4,
    elevation: 2,
  },

  selectedMealButton: {
    borderColor: PRIMARY,
    backgroundColor: "#EEF0FF",
  },

  mealText: {
    fontSize: 13,
    fontFamily: "Outfit_600SemiBold",
    color: TEXT_DARK,
  },

  selectedMealText: {
    color: PRIMARY,
  },

  checkCircle: {
    width: 21,
    height: 21,
    borderRadius: 11,
    backgroundColor: PRIMARY,
    alignItems: "center",
    justifyContent: "center",
  },

  buttonSection: {
    marginHorizontal: 19,
    marginTop: 17,
    gap: 9,
  },

  saveButton: {
    minHeight: 50,
    borderRadius: 15,
    backgroundColor: PRIMARY,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    shadowColor: PRIMARY,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 3,
  },

  disabledButton: {
    opacity: 0.5,
  },

  saveButtonText: {
    fontSize: 15,
    fontFamily: "Outfit_700Bold",
    color: "#FFFFFF",
  },

  chooseButton: {
    minHeight: 47,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },

  chooseButtonText: {
    fontSize: 14,
    fontFamily: "Outfit_600SemiBold",
    color: PRIMARY,
  },
});
