
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Image,
  ImageSourcePropType,
  StatusBar,
  Animated,
} from "react-native";

import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Plus, Zap, ArrowLeft } from "lucide-react-native";

type AnimatedNumber =
  | Animated.Value
  | Animated.AnimatedInterpolation<number>;

type Props = {
  mealId: string;
  date: string;
  onBack: () => void;
  panelTranslateY?: AnimatedNumber;
  heroOpacity?: AnimatedNumber;
};

type MealInfo = {
  title: string;
  image?: ImageSourcePropType;
};

type FoodItem = {
  name: string;
  detail: string;
  kcal: number;
};

export const HERO_BODY = 180;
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

const foodItems: FoodItem[] = [
  { name: "Salmon", detail: "Toasted · 100 g", kcal: 208 },
  { name: "Mixed veggies", detail: "Stir-fried · 1 serving", kcal: 167 },
  { name: "Avocado", detail: "Fresh · 136 grams", kcal: 227 },
];

const nutritionRows = [
  { title: "Energy", value: "0 kcal", main: true },
  { title: "Fat", value: "0 g", main: true },
  { title: "Saturated Fat", value: "0 g" },
  { title: "Monounsaturated Fat", value: "0 g" },
  { title: "Polyunsaturated Fat", value: "0 g" },
  { title: "Protein", value: "0 g", main: true },
  { title: "Carbs", value: "0 g", main: true },
  { title: "Dietary Fiber", value: "0 g" },
  { title: "Sugar", value: "0 g" },
  { title: "Other", value: "", main: true },
  { title: "Cholesterol", value: "0 mg" },
  { title: "Sodium", value: "0 mg" },
  { title: "Potassium", value: "0 mg" },
];

function Hero({
  image,
  opacity,
}: {
  image?: ImageSourcePropType;
  opacity?: AnimatedNumber;
}) {
  const insets = useSafeAreaInsets();

  const visibleHeight = insets.top + HERO_BODY;
  const heroHeight = visibleHeight + HERO_RADIUS;

  return (
    <View style={[styles.hero, { height: heroHeight }]}>
      {image ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.heroImageWrapper,
            opacity !== undefined ? { opacity } : undefined,
          ]}
        >
          <Image
            source={image}
            style={styles.heroImage}
            resizeMode="cover"
          />
        </Animated.View>
      ) : null}
    </View>
  );
}

export default function MealDetailsScreen({
  mealId,
  date,
  onBack,
  panelTranslateY,
  heroOpacity,
}: Props) {
  const meal = meals[mealId] ?? meals.breakfast;
  const insets = useSafeAreaInsets();

  const totalKcal = foodItems.reduce(
    (sum, item) => sum + item.kcal,
    0
  );

  const formattedDate = new Date(`${date}T12:00:00`).toLocaleDateString(
    "en-US",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <Pressable
        style={[
          styles.backButton,
          { top: insets.top + 12 },
        ]}
        onPress={onBack}
        hitSlop={10}
      >
        <ArrowLeft size={30} color="#FFFFFF" strokeWidth={3} />
      </Pressable>

      <ScrollView
        showsVerticalScrollIndicator={false}
        bounces={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingBottom: insets.bottom + 100,
          },
        ]}
      >
        <Hero image={meal.image} opacity={heroOpacity} />

        <Animated.View
          style={[
            styles.content,
            panelTranslateY
              ? {
                  transform: [{ translateY: panelTranslateY }],
                }
              : undefined,
          ]}
        >
          <View style={styles.mealHeading}>
            <View>
              <Text style={styles.mealTitle}>{meal.title}</Text>

              <Text style={styles.dateText}>
                Today, {formattedDate}
              </Text>
            </View>

            <View style={styles.totalCalories}>
              <Zap
                size={14}
                color={TEXT_DARK}
                fill={TEXT_DARK}
              />

              <Text style={styles.totalCaloriesValue}>
                {totalKcal}
              </Text>

              <Text style={styles.totalCaloriesUnit}>kcal</Text>
            </View>
          </View>

          <View style={styles.foodList}>
            {foodItems.map((item) => (
              <View key={item.name} style={styles.foodRow}>
                <View style={styles.foodInfo}>
                  <Text style={styles.foodName}>
                    {item.name}
                  </Text>

                  <Text style={styles.foodDetail}>
                    {item.detail}
                  </Text>
                </View>

                <Text style={styles.foodKcal}>
                  {item.kcal} kcal
                </Text>
              </View>
            ))}
          </View>

          <Pressable
            onPress={() => {}}
            style={styles.addFoodShadow}
          >
            <LinearGradient
              colors={["#4A55D6", "#7B97F2"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.addFoodButton}
            >
              <Plus
                size={19}
                color="#FFFFFF"
                strokeWidth={2.5}
              />

              <Text style={styles.addFoodText}>
                Add more food
              </Text>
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
        </Animated.View>
      </ScrollView>
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
  },

  scrollContent: {
    flexGrow: 1,
    backgroundColor: "#FFFFFF",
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
    zIndex: 0,
  },

  heroImageWrapper: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },

  heroImage: {
    width: "100%",
    height: "90%",
    alignSelf: "center",
  },

  content: {
    marginTop: -HERO_RADIUS,
    backgroundColor: "#FFFFFF",
    borderTopRightRadius: HERO_RADIUS,
    paddingHorizontal: 22,
    paddingTop: 34,
    paddingBottom: 40,
    zIndex: 1,
    elevation: 1,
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

  foodKcal: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 16,
    color: BLUE,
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
    fontSize: 15,
    color: "#85899C",
  },

  mainNutritionValue: {
    fontFamily: "Outfit_700Bold",
    fontSize: 16,
    color: "#252B62",
  },
});

