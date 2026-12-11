
import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ArrowLeft,
  Flame,
  Clock,
  Sparkles,
} from "lucide-react-native";

import { Colors } from "../../theme/colors";
import { Spacing } from "../../theme/spacing";
import GlassCard from "../../components/cards/GlassCard";

type Props = {
  visible: boolean;
  onClose: () => void;
};

type Meal = {
  id: string;
  name: string;
  category: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  time: string;
  ingredients: string[];
  reason: string;
};

const categories = [
  "All",
  "Breakfast",
  "Lunch",
  "Dinner",
  "Snacks",
];

const meals: Meal[] = [
  {
    id: "1",
    name: "Egg & Avocado Toast",
    category: "Breakfast",
    calories: 420,
    protein: 24,
    carbs: 38,
    fat: 19,
    time: "Breakfast",
    ingredients: [
      "Whole-grain bread",
      "Eggs",
      "Fresh avocado",
    ],
    reason:
      "Provides protein and healthy fats to support your daily nutrition and keep you satisfied throughout the morning.",
  },
  {
    id: "2",
    name: "Sri Lankan Rice & Fish",
    category: "Lunch",
    calories: 650,
    protein: 35,
    carbs: 85,
    fat: 18,
    time: "Lunch",
    ingredients: [
      "Cooked rice",
      "Fish",
      "Dhal",
      "Fresh vegetables",
    ],
    reason:
      "A balanced combination of carbohydrates and protein that provides energy and supports muscle recovery.",
  },
  {
    id: "3",
    name: "Chicken & Vegetable Bowl",
    category: "Dinner",
    calories: 520,
    protein: 42,
    carbs: 48,
    fat: 14,
    time: "Dinner",
    ingredients: [
      "Grilled chicken",
      "Cooked rice",
      "Mixed vegetables",
    ],
    reason:
      "Contains a good amount of protein to help support muscle maintenance and recovery.",
  },
  {
    id: "4",
    name: "Fresh Fruit Snack",
    category: "Snacks",
    calories: 180,
    protein: 3,
    carbs: 38,
    fat: 2,
    time: "Anytime",
    ingredients: [
      "Fresh seasonal fruits",
    ],
    reason:
      "A light snack that provides energy and adds variety to your daily food choices.",
  },
];

export default function AIMealIdeasScreen({
  visible,
  onClose,
}: Props) {
  const [selectedCategory, setSelectedCategory] =
    useState("All");

  const filteredMeals = useMemo(() => {
    if (selectedCategory === "All") {
      return meals;
    }

    return meals.filter(
      (meal) => meal.category === selectedCategory
    );
  }, [selectedCategory]);

  const handleClose = () => {
    setSelectedCategory("All");
    onClose();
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

            {filteredMeals.length === 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyTitle}>
                  No meal ideas found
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

  emptyState: {
    alignItems: "center",
    paddingVertical: 40,
  },

  emptyTitle: {
    color: "#20233A",
    fontSize: 17,
    fontFamily: "Outfit_700Bold",
  },

  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.97 }],
  },
});
