
import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  Modal,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ArrowLeft,
  Flame,
  Clock,
  Sparkles,
  RefreshCw,
} from "lucide-react-native";
import { doc, onSnapshot } from "firebase/firestore";

import { Colors } from "../../theme/colors";
import { Spacing } from "../../theme/spacing";
import GlassCard from "../../components/cards/GlassCard";

import { auth, db } from "../../services/firebase/firebaseConfig";
import {
  subscribeToDailyNutrition,
  DailyNutritionTotals,
} from "../../services/firebase/dailyNutritionService";

import {
  getMealRecommendations,
  MealRecommendation,
} from "../../services/ai/geminiService";

type Props = {
  visible: boolean;
  onClose: () => void;
};

type Meal = MealRecommendation & {
  id: string;
};

type NutritionGoals = {
  dailyCalories: number;
  protein: number;
};

const categories = [
  "All",
  "Breakfast",
  "Lunch",
  "Dinner",
  "Snacks",
];

const getDateKey = () => {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export default function AIMealIdeasScreen({
  visible,
  onClose,
}: Props) {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [nutritionGoals, setNutritionGoals] =
    useState<NutritionGoals | null>(null);

  const [dailyTotals, setDailyTotals] =
    useState<DailyNutritionTotals | null>(null);

  const [meals, setMeals] = useState<Meal[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [remainingCalories, setRemainingCalories] = useState(0);
  const [remainingProtein, setRemainingProtein] = useState(0);

  const filteredMeals = useMemo(() => {
    if (selectedCategory === "All") {
      return meals;
    }

    return meals.filter(
      (meal) => meal.category === selectedCategory
    );
  }, [selectedCategory, meals]);

  // Subscribe to the user's nutrition goals.
  useEffect(() => {
    if (!visible) return;

    const user = auth.currentUser;

    if (!user) {
      setError("Please sign in to get meal recommendations.");
      return;
    }

    const userRef = doc(db, "users", user.uid);

    const unsubscribe = onSnapshot(
      userRef,
      (snapshot) => {
        if (!snapshot.exists()) {
          setError("Complete your personal setup first.");
          return;
        }

        const data = snapshot.data();
        const goals = data.nutritionGoals;

        const dailyCalories = Number(goals?.dailyCalories);
        const protein = Number(goals?.protein);

        if (
          !Number.isFinite(dailyCalories) ||
          !Number.isFinite(protein) ||
          dailyCalories <= 0 ||
          protein <= 0
        ) {
          setError("Your nutrition goals are not available.");
          return;
        }

        setNutritionGoals({
          dailyCalories,
          protein,
        });

        setError("");
      },
      () => {
        setError("Unable to load your nutrition goals.");
      }
    );

    return unsubscribe;
  }, [visible]);

  // Subscribe to today's logged food and nutrition totals.
  useEffect(() => {
    if (!visible || !auth.currentUser) return;

    const unsubscribe = subscribeToDailyNutrition(
      getDateKey(),
      (totals) => {
        setDailyTotals(totals);
      },
      () => {
        setError("Unable to load today's food records.");
      }
    );

    return unsubscribe;
  }, [visible]);

  // Generate personalized recommendations using Gemini.
  useEffect(() => {
    if (!visible || !nutritionGoals || !dailyTotals) return;

    let cancelled = false;

    const generateRecommendations = async () => {
      setLoading(true);
      setError("");

      try {
        const result = await getMealRecommendations({
          dailyCalories: nutritionGoals.dailyCalories,
          dailyProtein: nutritionGoals.protein,
          consumedCalories: dailyTotals.calories,
          consumedProtein: dailyTotals.protein,
        });

        if (cancelled) return;

        setRemainingCalories(result?.remainingCalories ?? 0);
        setRemainingProtein(result?.remainingProtein ?? 0);

        const generatedMeals: Meal[] = (result?.meals ?? []).map(
          (meal, index) => ({
            ...meal,
            id: `${meal.category}-${index}`,
          })
        );

        setMeals(generatedMeals);
      } catch (err) {
        if (cancelled) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to generate meal recommendations."
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    generateRecommendations();

    return () => {
      cancelled = true;
    };
  }, [visible, nutritionGoals, dailyTotals]);

  const handleClose = () => {
    setSelectedCategory("All");
    onClose();
  };

  const handleRetry = () => {
    if (!nutritionGoals || !dailyTotals) return;

    setDailyTotals({ ...dailyTotals });
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={handleClose}
    >
      <View style={styles.modalRoot}>
        <Pressable
          style={styles.backdrop}
          onPress={handleClose}
        />

        <SafeAreaView
          style={styles.modalSurface}
          edges={["top"]}
        >
          <StatusBar barStyle="dark-content" />

          <View style={styles.fixedHeader}>
            <Pressable
              onPress={handleClose}
              style={({ pressed }) => [
                styles.backButton,
                pressed && styles.pressed,
              ]}
            >
              <ArrowLeft
                size={20}
                color={Colors.light.primary}
              />

              <Text style={styles.backButtonText}>
                Back
              </Text>
            </Pressable>

            <Text style={styles.pageTitle}>
              AI Meal Ideas
            </Text>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {nutritionGoals && dailyTotals && (
              <View style={styles.progressCard}>
                <Text style={styles.progressTitle}>
                  Your Daily Nutrition
                </Text>

                <View style={styles.progressRow}>
                  <View style={styles.progressItem}>
                    <Text style={styles.progressLabel}>
                      Calories Left
                    </Text>

                    <Text style={styles.progressValue}>
                      {remainingCalories} kcal
                    </Text>
                  </View>

                  <View style={styles.progressDivider} />

                  <View style={styles.progressItem}>
                    <Text style={styles.progressLabel}>
                      Protein Left
                    </Text>

                    <Text style={styles.progressValue}>
                      {remainingProtein.toFixed(1)} g
                    </Text>
                  </View>
                </View>

                <Text style={styles.consumedText}>
                  Consumed today: {dailyTotals.calories} kcal
                  {"  •  "}
                  {dailyTotals.protein.toFixed(1)} g protein
                </Text>
              </View>
            )}

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryList}
            >
              {categories.map((category) => {
                const active =
                  selectedCategory === category;

                return (
                  <Pressable
                    key={category}
                    onPress={() =>
                      setSelectedCategory(category)
                    }
                    style={({ pressed }) => [
                      styles.categoryChip,
                      active && styles.categoryChipActive,
                      pressed && styles.chipPressed,
                    ]}
                  >
                    <Text
                      style={[
                        styles.categoryText,
                        active && styles.categoryTextActive,
                      ]}
                    >
                      {category}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={styles.resultHeader}>
              <Text style={styles.resultTitle}>
                {selectedCategory === "All"
                  ? "Suggested Meals"
                  : selectedCategory}
              </Text>

              <Text style={styles.resultCount}>
                {filteredMeals.length} meals
              </Text>
            </View>

            {loading && (
              <View style={styles.loadingState}>
                <ActivityIndicator
                  size="large"
                  color={Colors.light.primary}
                />

                <Text style={styles.loadingTitle}>
                  Creating your meal ideas...
                </Text>

                <Text style={styles.loadingText}>
                  Gemini is analyzing your daily nutrition goals.
                </Text>
              </View>
            )}

            {!loading && error !== "" && (
              <View style={styles.errorState}>
                <Text style={styles.errorTitle}>
                  Unable to load meal ideas
                </Text>

                <Text style={styles.errorText}>
                  {error}
                </Text>

                <Pressable
                  onPress={handleRetry}
                  style={styles.retryButton}
                >
                  <RefreshCw
                    size={15}
                    color="#FFFFFF"
                  />

                  <Text style={styles.retryText}>
                    Try Again
                  </Text>
                </Pressable>
              </View>
            )}

            {!loading && !error && (
              <View style={styles.mealList}>
                {filteredMeals.map((meal) => (
                  <GlassCard
                    key={meal.id}
                    style={styles.mealCard}
                  >
                    <View style={styles.mealHeader}>
                      <View style={styles.mealHeadingInfo}>
                        <Text style={styles.mealName}>
                          {meal.name}
                        </Text>

                        <View style={styles.mealTimeRow}>
                          <Clock
                            size={13}
                            color="#858BA0"
                          />

                          <Text style={styles.mealTime}>
                            {meal.time}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.calorieBadge}>
                        <Flame
                          size={15}
                          color={Colors.light.primary}
                        />

                        <Text style={styles.calorieValue}>
                          {meal.calories}
                        </Text>

                        <Text style={styles.calorieUnit}>
                          kcal
                        </Text>
                      </View>
                    </View>

                    <View style={styles.nutritionRow}>
                      <View style={styles.nutritionItem}>
                        <Text style={styles.nutritionValue}>
                          {meal.protein}g
                        </Text>

                        <Text style={styles.nutritionLabel}>
                          Protein
                        </Text>
                      </View>

                      <View style={styles.nutritionDivider} />

                      <View style={styles.nutritionItem}>
                        <Text style={styles.nutritionValue}>
                          {meal.carbs}g
                        </Text>

                        <Text style={styles.nutritionLabel}>
                          Carbs
                        </Text>
                      </View>

                      <View style={styles.nutritionDivider} />

                      <View style={styles.nutritionItem}>
                        <Text style={styles.nutritionValue}>
                          {meal.fat}g
                        </Text>

                        <Text style={styles.nutritionLabel}>
                          Fat
                        </Text>
                      </View>
                    </View>

                    <View style={styles.ingredientsSection}>
                      <Text style={styles.detailsHeading}>
                        Ingredients
                      </Text>

                      <View style={styles.ingredientList}>
                        {meal.ingredients.map(
                          (ingredient, index) => (
                            <View
                              key={`${meal.id}-${index}`}
                              style={styles.ingredientItem}
                            >
                              <View
                                style={styles.ingredientDot}
                              />

                              <Text style={styles.ingredientText}>
                                {ingredient}
                              </Text>
                            </View>
                          )
                        )}
                      </View>
                    </View>

                    <View style={styles.reasonBox}>
                      <View style={styles.reasonHeader}>
                        <Sparkles
                          size={15}
                          color={Colors.light.primary}
                        />

                        <Text style={styles.reasonTitle}>
                          Why this meal?
                        </Text>
                      </View>

                      <Text style={styles.reasonText}>
                        {meal.reason}
                      </Text>
                    </View>
                  </GlassCard>
                ))}
              </View>
            )}

            {!loading &&
              !error &&
              filteredMeals.length === 0 && (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyTitle}>
                    No meal ideas found
                  </Text>

                  <Text style={styles.emptyText}>
                    Try another category or refresh your recommendations.
                  </Text>
                </View>
              )}
          </ScrollView>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: "flex-end",
  },

  backdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(20,23,45,0.42)",
  },

  modalSurface: {
    height: "92%",
    backgroundColor: Colors.light.background,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    overflow: "hidden",
  },

  fixedHeader: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: 15,
    backgroundColor: Colors.light.background,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7F0",
  },

  backButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: Colors.light.glassBorder,
  },

  backButtonText: {
    color: Colors.light.primary,
    fontSize: 14,
    fontFamily: "Outfit_600SemiBold",
  },

  pageTitle: {
    color: "#20233A",
    fontSize: 25,
    fontFamily: "Outfit_700Bold",
    marginTop: 14,
  },

  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: 20,
    paddingBottom: 35,
  },

  progressCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    padding: 15,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.light.glassBorder,
  },

  progressTitle: {
    color: "#303650",
    fontSize: 15,
    fontFamily: "Outfit_700Bold",
    marginBottom: 13,
  },

  progressRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  progressItem: {
    flex: 1,
  },

  progressLabel: {
    color: "#858BA0",
    fontSize: 12,
    fontFamily: "Outfit_500Medium",
  },

  progressValue: {
    color: Colors.light.primary,
    fontSize: 20,
    fontFamily: "Outfit_700Bold",
    marginTop: 4,
  },

  progressDivider: {
    width: 1,
    height: 38,
    backgroundColor: "#E5E7F0",
    marginHorizontal: 15,
  },

  consumedText: {
    color: "#858BA0",
    fontSize: 11,
    fontFamily: "Outfit_500Medium",
    marginTop: 13,
  },

  categoryList: {
    gap: 9,
    paddingBottom: 24,
  },

  categoryChip: {
    paddingHorizontal: 17,
    paddingVertical: 10,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#FFFFFF",
  },

  categoryChipActive: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
    shadowColor: Colors.light.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.16,
    shadowRadius: 5,
    elevation: 3,
  },

  categoryText: {
    color: "#555D78",
    fontSize: 13,
    fontFamily: "Outfit_600SemiBold",
  },

  categoryTextActive: {
    color: "#FFFFFF",
  },

  chipPressed: {
    opacity: 0.8,
  },

  resultHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },

  resultTitle: {
    color: "#252A43",
    fontSize: 18,
    fontFamily: "Outfit_700Bold",
  },

  resultCount: {
    color: "#858BA0",
    fontSize: 13,
    fontFamily: "Outfit_500Medium",
  },

  mealList: {
    gap: 15,
  },

  mealCard: {
    borderRadius: 20,
    padding: 17,
  },

  mealHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  mealHeadingInfo: {
    flex: 1,
    paddingRight: 10,
  },

  mealName: {
    color: "#20233A",
    fontSize: 19,
    lineHeight: 25,
    fontFamily: "Outfit_700Bold",
  },

  mealTimeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 7,
  },

  mealTime: {
    color: "#858BA0",
    fontSize: 12,
    fontFamily: "Outfit_500Medium",
  },

  calorieBadge: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EEF0FF",
    minWidth: 72,
    paddingHorizontal: 9,
    paddingVertical: 9,
    borderRadius: 13,
  },

  calorieValue: {
    color: Colors.light.primary,
    fontSize: 17,
    fontFamily: "Outfit_700Bold",
    marginTop: 2,
  },

  calorieUnit: {
    color: "#737A92",
    fontSize: 10,
    fontFamily: "Outfit_500Medium",
  },

  nutritionRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F4F5FA",
    borderRadius: 13,
    paddingVertical: 13,
    marginTop: 17,
  },

  nutritionItem: {
    flex: 1,
    alignItems: "center",
  },

  nutritionValue: {
    color: "#343A55",
    fontSize: 18,
    fontFamily: "Outfit_700Bold",
  },

  nutritionLabel: {
    color: "#858BA0",
    fontSize: 12,
    fontFamily: "Outfit_500Medium",
    marginTop: 3,
  },

  nutritionDivider: {
    width: 1,
    height: 32,
    backgroundColor: "#DFE1EB",
  },

  ingredientsSection: {
    marginTop: 17,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: "#E9EAF2",
  },

  detailsHeading: {
    color: "#303650",
    fontSize: 14,
    fontFamily: "Outfit_700Bold",
    marginBottom: 11,
  },

  ingredientList: {
    gap: 9,
  },

  ingredientItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },

  ingredientDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.light.primary,
  },

  ingredientText: {
    color: "#555D78",
    fontSize: 13,
    fontFamily: "Outfit_500Medium",
  },

  reasonBox: {
    backgroundColor: "#F0F1FF",
    borderRadius: 13,
    padding: 14,
    marginTop: 17,
  },

  reasonHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 7,
  },

  reasonTitle: {
    color: "#454B80",
    fontSize: 14,
    fontFamily: "Outfit_700Bold",
  },

  reasonText: {
    color: "#555D78",
    fontSize: 13,
    lineHeight: 20,
    fontFamily: "Outfit_400Regular",
  },

  loadingState: {
    alignItems: "center",
    paddingVertical: 55,
  },

  loadingTitle: {
    color: "#303650",
    fontSize: 16,
    fontFamily: "Outfit_700Bold",
    marginTop: 17,
  },

  loadingText: {
    color: "#858BA0",
    fontSize: 12,
    fontFamily: "Outfit_500Medium",
    marginTop: 7,
    textAlign: "center",
  },

  errorState: {
    alignItems: "center",
    paddingVertical: 40,
    paddingHorizontal: 15,
  },

  errorTitle: {
    color: "#303650",
    fontSize: 16,
    fontFamily: "Outfit_700Bold",
  },

  errorText: {
    color: "#858BA0",
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
    marginTop: 9,
  },

  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.light.primary,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 12,
    marginTop: 18,
  },

  retryText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontFamily: "Outfit_600SemiBold",
  },

  emptyState: {
    alignItems: "center",
    paddingVertical: 40,
    paddingHorizontal: 15,
  },

  emptyTitle: {
    color: "#20233A",
    fontSize: 17,
    fontFamily: "Outfit_700Bold",
  },

  emptyText: {
    color: "#858BA0",
    fontSize: 13,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 20,
  },

  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.97 }],
  },
});
