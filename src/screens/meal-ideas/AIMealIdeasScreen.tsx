
import React, { useEffect, useState } from "react";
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
import { LinearGradient } from "expo-linear-gradient";
import {
  ArrowLeft,
  Sparkles,
  Flame,
  Beef,
  Wheat,
  Droplets,
  Clock,
  Target,
} from "lucide-react-native";
import { doc, onSnapshot } from "firebase/firestore";

import { Colors } from "../../theme/colors";
import { Spacing } from "../../theme/spacing";
import GlassCard from "../../components/cards/GlassCard";
import { auth, db } from "../../services/firebase/firebaseConfig";

type Props = {
  visible: boolean;
  onClose: () => void;
};

type NutritionGoals = {
  dailyCalories: number;
  protein: number;
  carbs: number;
  fat: number;
};

const categories = ["All", "Breakfast", "Lunch", "Dinner", "Snacks"];

const meals = [
  {
    id: "1",
    name: "Sri Lankan Rice & Fish",
    category: "Lunch",
    type: "SRI LANKAN MEAL",
    emoji: "🍛",
    calories: 650,
    protein: 35,
    carbs: 85,
    fat: 18,
    time: "Lunch",
    description:
      "Rice served with grilled fish, dhal and a selection of fresh vegetables.",
    reason:
      "A balanced meal providing protein and energy to support your daily nutrition goals.",
  },
  {
    id: "2",
    name: "Egg & Avocado Toast",
    category: "Breakfast",
    type: "INTERNATIONAL MEAL",
    emoji: "🍳",
    calories: 420,
    protein: 24,
    carbs: 38,
    fat: 19,
    time: "Breakfast",
    description:
      "Whole-grain toast topped with eggs and fresh avocado.",
    reason:
      "A protein-rich breakfast with healthy fats to help start your day.",
  },
  {
    id: "3",
    name: "Chicken & Vegetable Bowl",
    category: "Dinner",
    type: "INTERNATIONAL MEAL",
    emoji: "🥗",
    calories: 520,
    protein: 42,
    carbs: 48,
    fat: 14,
    time: "Dinner",
    description:
      "Grilled chicken served with vegetables and brown rice.",
    reason:
      "A protein-rich meal that can contribute to your daily protein intake.",
  },
];

export default function AIMealIdeasScreen({
  visible,
  onClose,
}: Props) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [goals, setGoals] = useState<NutritionGoals | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!visible) return;

    const user = auth.currentUser;

    if (!user) {
      setLoading(false);
      return;
    }

    const unsubscribe = onSnapshot(
      doc(db, "users", user.uid),
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          const nutrition = data.nutritionGoals;

          if (nutrition) {
            setGoals({
              dailyCalories: Number(nutrition.dailyCalories) || 0,
              protein: Number(nutrition.protein) || 0,
              carbs: Number(nutrition.carbs) || 0,
              fat: Number(nutrition.fat) || 0,
            });
          } else {
            setGoals(null);
          }
        } else {
          setGoals(null);
        }

        setLoading(false);
      },
      (error) => {
        console.log("Meal ideas goals error:", error);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [visible]);

  const filteredMeals =
    selectedCategory === "All"
      ? meals
      : meals.filter((meal) => meal.category === selectedCategory);

  const renderGoal = (
    label: string,
    value: number | undefined,
    unit: string,
    Icon: React.ComponentType<any>
  ) => (
    <View style={styles.goalItem}>
      <View style={styles.goalIcon}>
        <Icon size={18} color={Colors.light.primary} strokeWidth={2} />
      </View>

      <Text style={styles.goalLabel}>{label}</Text>

      <Text style={styles.goalValue}>
        {loading ? "..." : value ? `${Math.round(value)}${unit}` : "--"}
      </Text>
    </View>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.modalRoot}>
        <Pressable style={styles.backdrop} onPress={onClose} />

        <SafeAreaView style={styles.modalSurface} edges={["top"]}>
          <StatusBar barStyle="dark-content" />

          <View style={styles.fixedHeader}>
            <Pressable
              onPress={onClose}
              style={({ pressed }) => [
                styles.backButton,
                pressed && styles.pressed,
              ]}
            >
              <ArrowLeft size={20} color={Colors.light.primary} />
              <Text style={styles.backButtonText}>Back</Text>
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <View style={styles.header}>
              <View style={styles.headerText}>
                <Text style={styles.eyebrow}>SMART NUTRITION</Text>

                <Text style={styles.title}>AI Meal Ideas</Text>

                <Text style={styles.subtitle}>
                  Discover meal ideas that match your nutrition goals.
                </Text>
              </View>

              <LinearGradient
                colors={["#5968DC", "#8879DD"]}
                style={styles.headerIcon}
              >
                <Sparkles size={27} color="#FFFFFF" />
              </LinearGradient>
            </View>

            <LinearGradient
              colors={["#4A55D6", "#6879E9"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.goalCard}
            >
              <View style={styles.goalCardHeading}>
                <View style={styles.goalHeadingLeft}>
                  <View style={styles.targetIcon}>
                    <Target size={19} color="#FFFFFF" />
                  </View>

                  <View>
                    <Text style={styles.goalCardTitle}>
                      Your Nutrition Goals
                    </Text>

                    <Text style={styles.goalCardSubtitle}>
                      Your daily nutrition targets
                    </Text>
                  </View>
                </View>

                <Sparkles size={20} color="#FFFFFF" />
              </View>

              <View style={styles.calorieGoal}>
                <Flame size={22} color="#FFE2A5" />

                <Text style={styles.calorieGoalValue}>
                  {loading
                    ? "..."
                    : goals?.dailyCalories
                    ? goals.dailyCalories.toLocaleString()
                    : "--"}
                </Text>

                <Text style={styles.calorieGoalUnit}>kcal / day</Text>
              </View>

              <View style={styles.goalDivider} />

              <View style={styles.goalGrid}>
                {renderGoal("Protein", goals?.protein, "g", Beef)}
                {renderGoal("Carbs", goals?.carbs, "g", Wheat)}
                {renderGoal("Fat", goals?.fat, "g", Droplets)}
              </View>
            </LinearGradient>

            <View style={styles.introSection}>
              <View style={styles.introText}>
                <Text style={styles.sectionTitle}>
                  Find Your Next Meal
                </Text>

                <Text style={styles.sectionSubtitle}>
                  Sri Lankan and international meal ideas
                </Text>
              </View>

              <View style={styles.ideaBadge}>
                <Sparkles size={13} color={Colors.light.primary} />
                <Text style={styles.ideaBadgeText}>MEAL IDEAS</Text>
              </View>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryList}
            >
              {categories.map((category) => {
                const active = selectedCategory === category;

                return (
                  <Pressable
                    key={category}
                    onPress={() => setSelectedCategory(category)}
                    style={[
                      styles.categoryChip,
                      active && styles.categoryChipActive,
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

            <View style={styles.mealList}>
              {filteredMeals.map((meal) => (
                <GlassCard key={meal.id} style={styles.mealCard}>
                  <View style={styles.mealTopRow}>
                    <View style={styles.mealImage}>
                      <Text style={styles.mealEmoji}>{meal.emoji}</Text>
                    </View>

                    <View style={styles.mealMainInfo}>
                      <Text style={styles.mealType}>{meal.type}</Text>

                      <Text style={styles.mealName}>{meal.name}</Text>

                      <View style={styles.mealTimeRow}>
                        <Clock size={14} color={Colors.light.textSecondary} />
                        <Text style={styles.mealTime}>{meal.time}</Text>
                      </View>
                    </View>

                    <View style={styles.caloriePill}>
                      <Flame size={14} color={Colors.light.primary} />
                      <Text style={styles.caloriePillText}>
                        {meal.calories}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.mealDescription}>
                    {meal.description}
                  </Text>

                  <View style={styles.macroRow}>
                    <View style={styles.macroTag}>
                      <Beef size={15} color="#D8799C" />
                      <Text style={styles.macroTagText}>
                        {meal.protein}g Protein
                      </Text>
                    </View>

                    <View style={styles.macroTag}>
                      <Wheat size={15} color="#B28B42" />
                      <Text style={styles.macroTagText}>
                        {meal.carbs}g Carbs
                      </Text>
                    </View>

                    <View style={styles.macroTag}>
                      <Droplets size={15} color="#6685D5" />
                      <Text style={styles.macroTagText}>
                        {meal.fat}g Fat
                      </Text>
                    </View>
                  </View>

                  <View style={styles.reasonBox}>
                    <Sparkles
                      size={16}
                      color={Colors.light.primary}
                    />

                    <Text style={styles.reasonText}>
                      {meal.reason}
                    </Text>
                  </View>
                </GlassCard>
              ))}
            </View>

            {filteredMeals.length === 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyTitle}>No meal ideas found</Text>
                <Text style={styles.emptySubtitle}>
                  Try selecting another category.
                </Text>
              </View>
            )}

            <View style={styles.footerNote}>
              <Sparkles size={16} color={Colors.light.primary} />

              <Text style={styles.footerText}>
                Nutrition values are estimates and may vary depending on
                ingredients and portion sizes.
              </Text>
            </View>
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
    paddingBottom: 5,
    backgroundColor: Colors.light.background,
    zIndex: 10,
  },

  backButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 8,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: Colors.light.glassBorder,
  },

  backButtonText: {
    color: Colors.light.primary,
    fontSize: 15,
    fontFamily: "Outfit_700Bold",
  },

  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: 45,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 23,
  },

  headerText: {
    flex: 1,
    paddingRight: 12,
  },

  eyebrow: {
    color: Colors.light.primary,
    fontSize: 11,
    letterSpacing: 1.5,
    fontFamily: "Outfit_700Bold",
    marginBottom: 6,
  },

  title: {
    color: "#20233A",
    fontSize: 31,
    fontFamily: "Outfit_700Bold",
  },

  subtitle: {
    color: "#626982",
    fontSize: 14,
    fontFamily: "Outfit_400Regular",
    marginTop: 5,
    lineHeight: 21,
  },

  headerIcon: {
    width: 55,
    height: 55,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#5968DC",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 9,
    elevation: 4,
  },

  goalCard: {
    borderRadius: 23,
    padding: 20,
    shadowColor: "#5967D7",
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 5,
  },

  goalCardHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  goalHeadingLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },

  targetIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },

  goalCardTitle: {
    color: "#FFFFFF",
    fontSize: 17,
    fontFamily: "Outfit_700Bold",
  },

  goalCardSubtitle: {
    color: "rgba(255,255,255,0.82)",
    fontSize: 12,
    fontFamily: "Outfit_400Regular",
    marginTop: 3,
  },

  calorieGoal: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 20,
    gap: 8,
  },

  calorieGoalValue: {
    color: "#FFFFFF",
    fontSize: 36,
    fontFamily: "Outfit_700Bold",
  },

  calorieGoalUnit: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 14,
    fontFamily: "Outfit_500Medium",
  },

  goalDivider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.25)",
    marginVertical: 17,
  },

  goalGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  goalItem: {
    flex: 1,
    alignItems: "flex-start",
  },

  goalIcon: {
    width: 33,
    height: 33,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.17)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 7,
  },

  goalLabel: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 12,
    fontFamily: "Outfit_500Medium",
  },

  goalValue: {
    color: "#FFFFFF",
    fontSize: 19,
    fontFamily: "Outfit_700Bold",
    marginTop: 3,
  },

  introSection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 29,
    marginBottom: 17,
  },

  introText: {
    flex: 1,
    paddingRight: 5,
  },

  sectionTitle: {
    color: "#20233A",
    fontSize: 21,
    fontFamily: "Outfit_700Bold",
  },

  sectionSubtitle: {
    color: "#626982",
    fontSize: 13,
    fontFamily: "Outfit_400Regular",
    marginTop: 5,
  },

  ideaBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#EFEDFF",
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 11,
  },

  ideaBadgeText: {
    color: Colors.light.primary,
    fontSize: 10,
    letterSpacing: 0.5,
    fontFamily: "Outfit_700Bold",
  },

  categoryList: {
    gap: 10,
    paddingBottom: 19,
  },

  categoryChip: {
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#FFFFFF",
  },

  categoryChipActive: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
    shadowColor: Colors.light.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
    elevation: 3,
  },

  categoryText: {
    color: "#555D78",
    fontSize: 14,
    fontFamily: "Outfit_600SemiBold",
  },

  categoryTextActive: {
    color: "#FFFFFF",
  },

  mealList: {
    gap: 16,
  },

  mealCard: {
    borderRadius: 21,
  },

  mealTopRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  mealImage: {
    width: 75,
    height: 75,
    borderRadius: 17,
    backgroundColor: "#EEF0FF",
    alignItems: "center",
    justifyContent: "center",
  },

  mealEmoji: {
    fontSize: 38,
  },

  mealMainInfo: {
    flex: 1,
    marginLeft: 13,
    paddingRight: 5,
  },

  mealType: {
    color: Colors.light.primary,
    fontSize: 10,
    letterSpacing: 0.8,
    fontFamily: "Outfit_700Bold",
    marginBottom: 5,
  },

  mealName: {
    color: "#20233A",
    fontSize: 17,
    fontFamily: "Outfit_700Bold",
    lineHeight: 22,
  },

  mealTimeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 6,
  },

  mealTime: {
    color: "#626982",
    fontSize: 13,
    fontFamily: "Outfit_500Medium",
  },

  caloriePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#EEF0FF",
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 11,
    alignSelf: "flex-start",
  },

  caloriePillText: {
    color: Colors.light.primary,
    fontSize: 14,
    fontFamily: "Outfit_700Bold",
  },

  mealDescription: {
    color: "#555D78",
    fontSize: 14,
    lineHeight: 21,
    fontFamily: "Outfit_400Regular",
    marginTop: 16,
  },

  macroRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 15,
  },

  macroTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#F1F2F8",
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderRadius: 10,
  },

  macroTagText: {
    color: "#414862",
    fontSize: 12,
    fontFamily: "Outfit_600SemiBold",
  },

  reasonBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#F0F1FF",
    borderRadius: 12,
    padding: 12,
    marginTop: 15,
  },

  reasonText: {
    flex: 1,
    color: "#414862",
    fontSize: 13,
    lineHeight: 19,
    fontFamily: "Outfit_500Medium",
  },

  emptyState: {
    alignItems: "center",
    paddingVertical: 35,
  },

  emptyTitle: {
    color: "#20233A",
    fontSize: 17,
    fontFamily: "Outfit_700Bold",
  },

  emptySubtitle: {
    color: "#626982",
    fontSize: 14,
    fontFamily: "Outfit_400Regular",
    marginTop: 6,
  },

  footerNote: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 9,
    marginTop: 23,
    paddingHorizontal: 4,
  },

  footerText: {
    flex: 1,
    color: "#626982",
    fontSize: 12,
    lineHeight: 18,
    fontFamily: "Outfit_400Regular",
  },

  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.97 }],
  },
});
