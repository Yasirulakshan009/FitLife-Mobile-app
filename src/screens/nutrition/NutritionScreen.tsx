
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  Pressable,
  Image,
  ImageSourcePropType,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";

import {
  CalendarDays,
  Flame,
  Plus,
  Utensils,
} from "lucide-react-native";

import { Colors } from "../../theme/colors";
import { Typography } from "../../theme/typography";

// --------------------------------------------------
// SAMPLE UI DATA
// --------------------------------------------------

const DAILY_TARGET = 2500;
const CONSUMED_CALORIES = 525;
const REMAINING_CALORIES = DAILY_TARGET - CONSUMED_CALORIES;

// Static sample recommendation for UI preview
const RECOMMENDED_CALORIES = 659;

interface Meal {
  id: string;
  title: string;
  isLogged: boolean;
  calories?: number;
  items?: string[];
  gradient: readonly [string, string];
  glow: string;
  buttonColor: string;
  image?: ImageSourcePropType;
}

const meals: Meal[] = [
    {
      id: "breakfast",
      title: "Breakfast",
      isLogged: true,
      calories: 525,
      items: ["Bread", "Peanut butter", "Apple"],
      gradient: ["#FF7E8B", "#FF9F85"],
      glow: "#FF8A8A",
      buttonColor: "#E85E6B",
      image: require("../../assets/images/meals/breakfast.png"),
    },
    {
      id: "lunch",
      title: "Lunch",
      isLogged: false,
      gradient: ["#4A55D6", "#7B97F2"],
      glow: "#4A91FF",
      buttonColor: "#3442B7",
      image: require("../../assets/images/meals/lunch.png"),
    },
    {
      id: "snacks",
      title: "Snacks",
      isLogged: false,
      gradient: ["#FF8FB1", "#F5447C"],
      glow: "#FF5C8D",
      buttonColor: "#E93670",
      image: require("../../assets/images/meals/snack.png"),
    },
    {
      id: "dinner",
      title: "Dinner",
      isLogged: false,
      gradient: ["#6A62D6", "#3D3A9E"],
      glow: "#5B54C8",
      buttonColor: "#302B86",
      image: require("../../assets/images/meals/dinner.png"),
    },
];

const CARD_RADIUS = 22;
const CARD_BIG_RADIUS = 64;

// --------------------------------------------------
// MAIN SCREEN
// --------------------------------------------------

export default function NutritionScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* HEADER */}

        <View style={styles.header}>
          <View>
            <Text style={styles.headerSubtitle}>
              YOUR DAILY NUTRITION
            </Text>

            <Text style={styles.headerTitle}>
              Food Diary
            </Text>
          </View>

          <Pressable style={styles.calendarButton}>
            <CalendarDays
              size={23}
              color={Colors.light.primary}
              strokeWidth={2}
            />
          </Pressable>
        </View>

        {/* NUTRITION SUMMARY */}

        <View style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <View style={styles.summaryTitleContainer}>
              <View style={styles.summaryIcon}>
                <Flame
                  size={19}
                  color={Colors.light.primary}
                />
              </View>

              <Text style={styles.summaryTitle}>
                Nutrition Summary
              </Text>
            </View>

            <Text style={styles.todayText}>
              Today
            </Text>
          </View>

          <View style={styles.calorieRow}>
            <View>
              <Text style={styles.consumedLabel}>
                Calories Consumed
              </Text>

              <View style={styles.consumedValueRow}>
                <Text style={styles.consumedValue}>
                  {CONSUMED_CALORIES}
                </Text>

                <Text style={styles.kcalText}>
                  kcal
                </Text>
              </View>
            </View>

            <View style={styles.targetContainer}>
              <Text style={styles.targetLabel}>
                Daily Target
              </Text>

              <Text style={styles.targetValue}>
                {DAILY_TARGET.toLocaleString()}
              </Text>

              <Text style={styles.targetKcal}>
                kcal
              </Text>
            </View>
          </View>

          {/* PROGRESS BAR */}

          <View style={styles.progressBackground}>
            <View style={styles.progressFill} />
          </View>

          <View style={styles.remainingRow}>
            <Text style={styles.remainingLabel}>
              Remaining
            </Text>

            <Text style={styles.remainingValue}>
              {REMAINING_CALORIES.toLocaleString()} kcal
            </Text>
          </View>

          <View style={styles.macroDivider} />

          {/* MACROS */}

          <View style={styles.macroContainer}>
            <View style={styles.macroItem}>
              <View
                style={[
                  styles.macroDot,
                  { backgroundColor: "#FF8FB1" },
                ]}
              />

              <Text style={styles.macroLabel}>
                Protein
              </Text>

              <Text style={styles.macroValue}>
                --g
              </Text>
            </View>

            <View style={styles.macroItem}>
              <View
                style={[
                  styles.macroDot,
                  { backgroundColor: "#5F7CEA" },
                ]}
              />

              <Text style={styles.macroLabel}>
                Carbs
              </Text>

              <Text style={styles.macroValue}>
                --g
              </Text>
            </View>

            <View style={styles.macroItem}>
              <View
                style={[
                  styles.macroDot,
                  { backgroundColor: "#FFAE8A" },
                ]}
              />

              <Text style={styles.macroLabel}>
                Fat
              </Text>

              <Text style={styles.macroValue}>
                --g
              </Text>
            </View>
          </View>
        </View>

        {/* MEALS SECTION */}

        <View style={styles.mealSection}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>
                Today's Meals
              </Text>

              <Text style={styles.sectionSubtitle}>
                Track your daily food intake
              </Text>
            </View>

            <View style={styles.mealCount}>
              <Utensils
                size={14}
                color={Colors.light.primary}
              />

              <Text style={styles.mealCountText}>
                4 Meals
              </Text>
            </View>
          </View>

          {/* MEAL CARDS */}

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.mealScrollContent}
          >
            {meals.map((meal) => (
              <View
                key={meal.id}
                style={[
                  styles.mealShadow,
                  { shadowColor: meal.glow },
                ]}
              >
                <LinearGradient
                  colors={meal.gradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.mealCard}
                >
                  {/* DECORATIVE CIRCLE */}

                  <View
                    pointerEvents="none"
                    style={styles.highlightCircle}
                  />

                  <View style={styles.mealContent}>
                    {/* TOP CONTENT */}

                    <View style={styles.mealTop}>
                      <Text style={styles.mealTitle}>
                        {meal.title}
                      </Text>

                      {meal.isLogged ? (
                        <View style={styles.itemsContainer}>
                          {meal.items?.map((item, index) => (
                            <Text
                              key={`${meal.id}-${index}`}
                              style={styles.itemText}
                            >
                              {item}
                            </Text>
                          ))}
                        </View>
                      ) : (
                        <View style={styles.recommendationContainer}>
                          <Text style={styles.recommendationLabel}>
                            Recommended
                          </Text>

                          <Text style={styles.recommendationValue}>
                            {RECOMMENDED_CALORIES} kcal
                          </Text>
                        </View>
                      )}
                    </View>

                    {/* BOTTOM CONTENT */}

                    <View style={styles.mealBottom}>
                      {meal.isLogged ? (
                        <Text style={styles.mealCalories}>
                          {meal.calories?.toLocaleString()}
                          <Text style={styles.mealCaloriesUnit}>
                            {" "}kcal
                          </Text>
                        </Text>
                      ) : (
                        <Pressable
                          style={styles.addFoodButton}
                          onPress={() => {}}
                        >
                          <Plus
                            size={30}
                            color={meal.buttonColor}
                            strokeWidth={2.8}
                          />
                        </Pressable>
                      )}
                    </View>
                  </View>
                </LinearGradient>

                {/* FOOD IMAGE */}

                {meal.image ? (
                  <Image
                    source={meal.image}
                    style={styles.mealImage}
                    resizeMode="contain"
                  />
                ) : null}
              </View>
            ))}
          </ScrollView>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// --------------------------------------------------
// STYLES
// --------------------------------------------------

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 120,
  },

  // HEADER

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 22,
  },

  headerSubtitle: {
    ...Typography.caption,
    color: Colors.light.textSecondary,
    letterSpacing: 1.5,
    marginBottom: 4,
  },

  headerTitle: {
    ...Typography.heading,
    fontSize: 30,
    color: Colors.light.text,
  },

  calendarButton: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: Colors.light.surface,
    alignItems: "center",
    justifyContent: "center",
  },

  // SUMMARY CARD

  summaryCard: {
    backgroundColor: Colors.light.surface,
    borderRadius: 24,
    padding: 20,
    marginBottom: 28,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },

  summaryHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 22,
  },

  summaryTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
  },

  summaryIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: Colors.light.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },

  summaryTitle: {
    ...Typography.title,
    fontSize: 17,
    color: Colors.light.text,
  },

  todayText: {
    ...Typography.caption,
    color: Colors.light.textSecondary,
  },

  calorieRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },

  consumedLabel: {
    ...Typography.caption,
    color: Colors.light.textSecondary,
    marginBottom: 3,
  },

  consumedValueRow: {
    flexDirection: "row",
    alignItems: "baseline",
  },

  consumedValue: {
    ...Typography.heading,
    fontSize: 34,
    color: Colors.light.text,
  },

  kcalText: {
    ...Typography.body,
    fontSize: 13,
    color: Colors.light.textSecondary,
    marginLeft: 5,
  },

  targetContainer: {
    alignItems: "flex-end",
  },

  targetLabel: {
    ...Typography.caption,
    color: Colors.light.textSecondary,
    marginBottom: 3,
  },

  targetValue: {
    ...Typography.title,
    fontSize: 20,
    color: Colors.light.text,
  },

  targetKcal: {
    ...Typography.caption,
    color: Colors.light.textSecondary,
  },

  progressBackground: {
    height: 9,
    borderRadius: 10,
    backgroundColor: Colors.light.primaryLight,
    overflow: "hidden",
  },

  progressFill: {
    width: "21%",
    height: "100%",
    borderRadius: 10,
    backgroundColor: Colors.light.primary,
  },

  remainingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },

  remainingLabel: {
    ...Typography.body,
    fontSize: 13,
    color: Colors.light.textSecondary,
  },

  remainingValue: {
    ...Typography.body,
    fontSize: 13,
    fontFamily: "Outfit_700Bold",
    color: Colors.light.primary,
  },

  macroDivider: {
    height: 1,
    backgroundColor: Colors.light.border,
    marginVertical: 17,
  },

  macroContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  macroItem: {
    flexDirection: "row",
    alignItems: "center",
  },

  macroDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },

  macroLabel: {
    ...Typography.caption,
    color: Colors.light.textSecondary,
    marginRight: 5,
  },

  macroValue: {
    ...Typography.body,
    fontSize: 13,
    fontFamily: "Outfit_600SemiBold",
    color: Colors.light.text,
  },

  // MEALS SECTION

  mealSection: {
    marginTop: 2,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },

  sectionTitle: {
    ...Typography.title,
    fontSize: 21,
    color: Colors.light.text,
  },

  sectionSubtitle: {
    ...Typography.caption,
    color: Colors.light.textSecondary,
    marginTop: 3,
  },

  mealCount: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.light.surface,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 20,
  },

  mealCountText: {
    ...Typography.caption,
    fontFamily: "Outfit_600SemiBold",
    color: Colors.light.primary,
    marginLeft: 5,
  },

  mealScrollContent: {
    paddingTop: 36,
    paddingBottom: 30,
    paddingRight: 15,
    alignItems: "stretch",
  },

  // MEAL CARD

  mealShadow: {
    width: 150,
    marginRight: 16,
    borderTopLeftRadius: CARD_RADIUS,
    borderTopRightRadius: CARD_BIG_RADIUS,
    borderBottomLeftRadius: CARD_RADIUS,
    borderBottomRightRadius: CARD_RADIUS,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 14,
    elevation: 10,
  },

  mealCard: {
    minHeight: 235,
    paddingHorizontal: 18,
    paddingTop: 62,
    paddingBottom: 18,
    overflow: "hidden",
    borderTopLeftRadius: CARD_RADIUS,
    borderTopRightRadius: CARD_BIG_RADIUS,
    borderBottomLeftRadius: CARD_RADIUS,
    borderBottomRightRadius: CARD_RADIUS,
  },

  mealContent: {
    flexGrow: 1,
    justifyContent: "space-between",
  },

  highlightCircle: {
    position: "absolute",
    top: -76,
    left: -30,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "rgba(255,255,255,0.16)",
  },

  mealImage: {
    position: "absolute",
    top: -30,
    left: 14,
    width: 78,
    height: 78,
  },

  mealTop: {
    alignItems: "flex-start",
  },

  mealTitle: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 25,
    color: "#FFFFFF",
    marginTop:5,
  },

  itemsContainer: {
    marginTop: 9,
  },

  itemText: {
    fontFamily: "Outfit_500Medium",
    fontSize: 14,
    lineHeight: 20,
    color: "#FFFFFF",
  },

  recommendationContainer: {
    marginTop: 9,
    gap: 2,
  },

  recommendationLabel: {
    fontFamily: "Outfit_500Medium",
    fontSize: 13,
    lineHeight: 16,
    color: "#D9D9D9",
  },

  recommendationValue: {
    fontFamily: "Outfit_500Medium",
    fontSize: 13,
    lineHeight: 20,
    color: "#D9D9D9",
    marginTop: 0,
  },

  mealBottom: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginTop: 20,
  },

  mealCalories: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 36,
    color: "#FFFFFF",
  },

  mealCaloriesUnit: {
    fontFamily: "Outfit_500Medium",
    fontSize: 15,
    color: "#FFFFFF",
  },

  addFoodButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
});
