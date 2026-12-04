
import React, { useEffect, useState } from "react";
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

import { LinearGradient } from "expo-linear-gradient";
import Svg, { Circle } from "react-native-svg";

import {
  ChartNoAxesColumnIncreasing,
  UserRound,
  ArrowUpRight,
  ScanLine,
  Sparkles,
  Utensils,
  PersonStanding,
} from "lucide-react-native";

import { Colors } from "../../theme/colors";
import { Spacing, Radius } from "../../theme/spacing";
import { Typography } from "../../theme/typography";

import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../../services/firebase/firebaseConfig";

interface NutritionGoals {
  dailyCalories: number;
  protein: number;
  carbs: number;
  fat: number;
}

interface QuickAction {
  title: string;
  subtitle: string;
  color: string;
  secondColor: string;
  glow: string;
  Icon: React.ComponentType<any>;
  image: ImageSourcePropType;
}

const quickActions: QuickAction[] = [
  {
    title: "Food Scanner",
    subtitle: "Scan your meals",
    color: "#FF8FB1",
    secondColor: "#FF4F85",
    glow: "#FF5C8D",
    Icon: ScanLine,
    image: require("../../assets/images/actions/food-scanner.png"),
  },
  {
    title: "AI Meal Ideas",
    subtitle: "Discover healthy meals",
    color: "#4A55D6",
    secondColor: "#7B97F2",
    glow: "#4A91FF",
    Icon: Sparkles,
    image: require("../../assets/images/actions/ai-meal-ideas.png"),
  },
  {
    title: "Food Diary",
    subtitle: "Manage your meals",
    color: "#FF7E8B",
    secondColor: "#FFAE8A",
    glow: "#FF8A8A",
    Icon: Utensils,
    image: require("../../assets/images/actions/food-diary.png"),
  },
  {
    title: "3D Body Avatar",
    subtitle: "Explore your body",
    color: "#6A62D6",
    secondColor: "#3D3A9E",
    glow: "#5B54C8",
    Icon: PersonStanding,
    image: require("../../assets/images/actions/body-avatar.png"),
  },
];

const CARD_RADIUS = 22;
const CARD_BIG_RADIUS = 64;

const RING_SIZE = 120;
const RING_STROKE = 10;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export default function HomeScreen() {
  const user = auth.currentUser;
  const userName = user?.displayName || "User";

  const [nutritionGoals, setNutritionGoals] =
    useState<NutritionGoals | null>(null);

  const [loadingGoals, setLoadingGoals] = useState(true);
  const [goalsError, setGoalsError] = useState(false);

  // Temporary consumed values
  const [consumedCalories] = useState(0);
  const [consumedProtein] = useState(0);
  const [consumedCarbs] = useState(0);
  const [consumedFat] = useState(0);

  // Load nutrition goals from Firebase
  useEffect(() => {
    if (!user) {
      setLoadingGoals(false);
      return;
    }

    const userRef = doc(db, "users", user.uid);

    const unsubscribe = onSnapshot(
      userRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          const goals = data.nutritionGoals;

          if (goals) {
            setNutritionGoals({
              dailyCalories: goals.dailyCalories,
              protein: goals.protein,
              carbs: goals.carbs,
              fat: goals.fat,
            });
          } else {
            setNutritionGoals(null);
          }
        } else {
          setNutritionGoals(null);
        }

        setGoalsError(false);
        setLoadingGoals(false);
      },
      (error) => {
        console.log("Nutrition goals loading error:", error);
        setGoalsError(true);
        setLoadingGoals(false);
      }
    );

    return unsubscribe;
  }, [user?.uid]);

  // Calorie progress
  const calorieProgress =
    nutritionGoals && nutritionGoals.dailyCalories > 0
      ? Math.min(
          (consumedCalories / nutritionGoals.dailyCalories) * 100,
          100
        )
      : 0;

  // Remaining calories
  const remainingCalories = nutritionGoals
    ? Math.max(
        nutritionGoals.dailyCalories - consumedCalories,
        0
      )
    : 0;

  // Greeting
  const getGreeting = () => {
    const hour = new Date().getHours();

    if (hour < 12) return "Good Morning";
    if (hour < 16) return "Good Afternoon";
    if (hour < 19) return "Good Evening";

    return "Good Night";
  };

  // Macro progress calculation
  const getMacroProgress = (
    consumed: number,
    goal?: number
  ) => {
    if (!goal || goal <= 0) return 0;

    return Math.min((consumed / goal) * 100, 100);
  };

  // Macro progress bar
  const renderMacro = (
    title: string,
    consumed: number,
    goal: number | undefined,
    color: string,
    trackColor: string
  ) => {
    const progress = getMacroProgress(consumed, goal);

    return (
      <View style={styles.macroItem}>
        <Text style={styles.macroTitle}>{title}</Text>

        <View
          style={[
            styles.macroTrack,
            { backgroundColor: trackColor },
          ]}
        >
          <View
            style={[
              styles.macroFill,
              {
                width: `${progress}%`,
                backgroundColor: color,
              },
            ]}
          />
        </View>

        {/* Consumed value / Goal value */}
        <View style={styles.macroValueRow}>
          <Text style={styles.macroConsumed}>
            {goal !== undefined ? `${consumed}g` : "--"}
          </Text>

          {goal !== undefined && (
            <>
              <Text style={styles.macroSlash}>/</Text>

              <Text style={styles.macroGoal}>
                {goal}g
              </Text>
            </>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* HEADER */}

        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>
              {getGreeting()}
            </Text>

            <Text style={styles.userName}>
              {userName}
            </Text>

            <Text style={styles.headerSubtitle}>
              Let's take care of your body today.
            </Text>
          </View>

          <Pressable style={styles.profileButton}>
            <UserRound
              size={23}
              color={Colors.light.primary}
            />
          </Pressable>
        </View>

        {/* DAILY NUTRITION CARD */}

        <View style={styles.nutritionCard}>
          <View style={styles.nutritionHeader}>
            <Text style={styles.nutritionTitle}>
              Daily Nutrition
            </Text>
          </View>

          <View style={styles.nutritionMain}>
            {/* EATEN AND DAILY GOAL */}

            <View style={styles.calorieInfo}>

              {/* EATEN CALORIES */}

              <View style={styles.calorieRow}>
                <View style={styles.eatenIndicator} />

                <View style={styles.calorieTextContainer}>
                  <Text style={styles.calorieLabel}>
                    Eaten
                  </Text>

                  <View style={styles.calorieValueRow}>
                    <Text style={styles.calorieEmoji}>
                      🥣
                    </Text>

                    <Text style={styles.calorieValue}>
                      {loadingGoals
                        ? "..."
                        : goalsError
                        ? "--"
                        : consumedCalories.toLocaleString()}
                    </Text>

                    <Text style={styles.calorieUnit}>
                      kcal
                    </Text>
                  </View>
                </View>
              </View>

              {/* DAILY CALORIE GOAL */}

              <View style={styles.calorieRow}>
                <View style={styles.goalIndicator} />

                <View style={styles.calorieTextContainer}>
                  <Text style={styles.calorieLabel}>
                    Daily Goal
                  </Text>

                  <View style={styles.calorieValueRow}>
                    <Text style={styles.calorieEmoji}>
                      🎯
                    </Text>

                    <Text style={styles.goalValue}>
                      {loadingGoals
                        ? "..."
                        : goalsError || !nutritionGoals
                        ? "--"
                        : nutritionGoals.dailyCalories.toLocaleString()}
                    </Text>

                    <Text style={styles.calorieUnit}>
                      kcal
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {/* CIRCULAR CALORIE PROGRESS */}

            <View style={styles.ringContainer}>
              <Svg
                width={RING_SIZE}
                height={RING_SIZE}
              >
                <Circle
                  cx={RING_SIZE / 2}
                  cy={RING_SIZE / 2}
                  r={RING_RADIUS}
                  stroke="#E5EAF8"
                  strokeWidth={RING_STROKE}
                  fill="none"
                />

                <Circle
                  cx={RING_SIZE / 2}
                  cy={RING_SIZE / 2}
                  r={RING_RADIUS}
                  stroke="#5145D9"
                  strokeWidth={RING_STROKE}
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
                  strokeDashoffset={
                    CIRCUMFERENCE -
                    (CIRCUMFERENCE * calorieProgress) / 100
                  }
                  rotation="-90"
                  origin={`${RING_SIZE / 2}, ${RING_SIZE / 2}`}
                />
              </Svg>

              <View style={styles.ringCenter}>
                <Text style={styles.ringNumber}>
                  {loadingGoals || goalsError || !nutritionGoals
                    ? "--"
                    : remainingCalories.toLocaleString()}
                </Text>

                <Text style={styles.ringLabel}>
                  kcal left
                </Text>
              </View>
            </View>
          </View>

          {/* DIVIDER */}

          <View style={styles.nutritionDivider} />

          {/* MACRONUTRIENTS */}

          <View style={styles.macroContainer}>
            {renderMacro(
              "Carbs",
              consumedCarbs,
              nutritionGoals?.carbs,
              "#5367D9",
              "#E5E9FF"
            )}

            {renderMacro(
              "Protein",
              consumedProtein,
              nutritionGoals?.protein,
              "#F18AAE",
              "#FBE4ED"
            )}

            {renderMacro(
              "Fat",
              consumedFat,
              nutritionGoals?.fat,
              "#E8C75D",
              "#F9F0CE"
            )}
          </View>
        </View>

        {/* QUICK ACTIONS */}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Quick Actions
          </Text>

          <Text style={styles.sectionSubtitle}>
            Explore FitLife
          </Text>
        </View>

        <View style={styles.actionGrid}>
          {quickActions.map((item, index) => {
            const Icon = item.Icon;

            return (
              <Pressable
                key={index}
                style={({ pressed }) => [
                  styles.actionCard,
                  pressed && styles.pressed,
                ]}
                onPress={() => {}}
              >
                <View
                  style={[
                    styles.actionShadow,
                    {
                      shadowColor: item.glow,
                      backgroundColor: item.color,
                    },
                  ]}
                >
                  <LinearGradient
                    colors={[item.color, item.secondColor]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.actionGlass}
                  >
                    <View
                      pointerEvents="none"
                      style={styles.highlightCircle}
                    />

                    <View>
                      <Text style={styles.actionTitle}>
                        {item.title}
                      </Text>

                      <Text style={styles.actionSubtitle}>
                        {item.subtitle}
                      </Text>
                    </View>

                    <View style={styles.actionArrowButton}>
                      <ArrowUpRight
                        size={18}
                        color={item.color}
                        strokeWidth={2.6}
                      />
                    </View>
                  </LinearGradient>
                </View>

                {item.image ? (
                  <Image
                    source={item.image}
                    style={styles.actionImage}
                    resizeMode="contain"
                  />
                ) : (
                  <View style={styles.iconBadge}>
                    <Icon
                      size={26}
                      color={item.color}
                      strokeWidth={2.4}
                    />
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>

        {/* BODY PROGRESS */}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Body Progress
          </Text>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.progressPressable,
            pressed && styles.pressed,
          ]}
          onPress={() => {}}
        >
          <View style={styles.progressCard}>
            <View style={styles.bodyProgressContent}>
              <View style={styles.bodyIconOuter}>
                <View style={styles.bodyIconRing}>
                  <LinearGradient
                    colors={["#4A55D6", "#7B97F2"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.bodyIconInner}
                  >
                    <ChartNoAxesColumnIncreasing
                      size={24}
                      color="#FFFFFF"
                      strokeWidth={2.5}
                    />
                  </LinearGradient>
                </View>

                <View style={styles.bodyIconDot} />
                <View style={styles.bodyIconDotSmall} />
              </View>

              <View style={styles.bodyTextContainer}>
                <Text style={styles.bodyTitle}>
                  Your Body Journey
                </Text>

                <Text style={styles.bodySubtitle}>
                  Track your weekly measurements and body changes.
                </Text>
              </View>

              <ArrowUpRight
                size={22}
                color={Colors.light.primary}
                strokeWidth={2.3}
              />
            </View>
          </View>
        </Pressable>

        <View style={styles.bottomSpace} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },

  scrollContent: {
    paddingHorizontal: Spacing.xl,
    paddingTop: 55,
    paddingBottom: 120,
  },

  /* HEADER */

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.xxl,
    marginTop: Spacing.sm,
  },

  greeting: {
    color: Colors.light.textSecondary,
    ...Typography.body,
    fontSize: Typography.body.fontSize - 1,
    fontFamily: "Outfit_600SemiBold",
  },

  userName: {
    color: Colors.light.text,
    fontSize: 29,
    fontFamily: "Outfit_800ExtraBold",
    marginTop: Spacing.xs,
  },

  headerSubtitle: {
    color: Colors.light.textSecondary,
    fontSize: Typography.caption.fontSize + 1,
    fontFamily: "Outfit_500Medium",
    marginTop: Spacing.xs,
  },

  profileButton: {
    width: 48,
    height: 48,
    borderRadius: Radius.full,
    backgroundColor: Colors.light.glass,
    borderWidth: 1,
    borderColor: Colors.light.glassBorder,
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
  },

  /* NUTRITION CARD */

  nutritionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 25,
    borderTopRightRadius: 80,
    padding: 20,
    marginBottom: Spacing.xxl,
    borderWidth: 1,
    borderColor: "#F0F1F8",
    shadowColor: "#6572B8",
    shadowOffset: {
      width: 0,
      height: 7,
    },
    shadowOpacity: 0.09,
    shadowRadius: 16,
    elevation: 5,
  },

  nutritionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  nutritionTitle: {
    color: "#20243A",
    fontSize: 17,
    fontFamily: "Outfit_700Bold",
    marginBottom: 20,
  },

  nutritionMain: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  /* CALORIE INFORMATION */

  calorieInfo: {
    flex: 1,
    justifyContent: "center",
    gap: 18,
  },

  calorieRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  eatenIndicator: {
    width: 6,
    height: 50,
    borderRadius: 5,
    backgroundColor: "#4A55D6",
    marginRight: 12,
  },

  goalIndicator: {
    width: 6,
    height: 50,
    borderRadius: 5,
    backgroundColor: "#FF5C8D",
    marginRight: 12,
  },

  calorieTextContainer: {
    justifyContent: "center",
  },

  calorieLabel: {
    color: "#656B85",
    fontSize: 14,
    fontFamily: "Outfit_600SemiBold",
    marginBottom: 3,
  },

  calorieValueRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  calorieEmoji: {
    fontSize: 16,
  },

  calorieValue: {
    color: "#252B50",
    fontSize: 23,
    fontFamily: "Outfit_800ExtraBold",
  },

  goalValue: {
    color: "#FF5C8D",
    fontSize: 23,
    fontFamily: "Outfit_800ExtraBold",
  },

  calorieUnit: {
    color: "#656B85",
    fontSize: 13,
    fontFamily: "Outfit_500Medium",
  },

  /* CIRCULAR PROGRESS */

  ringContainer: {
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
    marginTop: -10,
  },

  ringCenter: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },

  ringNumber: {
    color: "#3545B5",
    fontSize: 28,
    fontFamily: "Outfit_700Bold",
  },

  ringLabel: {
    color: "#656B85",
    fontSize: 13,
    fontFamily: "Outfit_500Medium",
    marginTop: -1,
  },

  /* MACROS */

  nutritionDivider: {
    height: 1,
    backgroundColor: "#ECEEF4",
    marginTop: 22,
    marginBottom: 17,
  },

  macroContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },

  macroItem: {
    flex: 1,
  },

  macroTitle: {
    color: "#000000",
    fontSize: 15,
    fontFamily: "Outfit_600SemiBold",
    marginBottom: 8,
  },

  macroTrack: {
    height: 9,
    width: "100%",
    borderRadius: 20,
    overflow: "hidden",
  },

  macroFill: {
    height: "100%",
    borderRadius: 20,
  },

  macroValueRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 7,
    gap: 3,
  },

  macroConsumed: {
    color: "#252B50",
    fontSize: 13,
    fontFamily: "Outfit_800ExtraBold",
  },

  macroSlash: {
    color: "#9295A3",
    fontSize: 14,
    fontFamily: "Outfit_500Medium",
  },

  macroGoal: {
    color: "#73788A",
    fontSize: 15,
    fontFamily: "Outfit_500Medium",
  },

  /* SECTION HEADERS */

  sectionHeader: {
    marginBottom: Spacing.md,
  },

  sectionTitle: {
    color: Colors.light.text,
    fontSize: Typography.title.fontSize,
    fontFamily: "Outfit_800ExtraBold",
  },

  sectionSubtitle: {
    color: Colors.light.textSecondary,
    fontSize: Typography.caption.fontSize + 1,
    fontFamily: "Outfit_600SemiBold",
    marginTop: Spacing.xs,
  },

  /* QUICK ACTIONS */

  actionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 40,
    marginTop: 22,
    marginBottom: Spacing.xxl + 3,
  },

  actionCard: {
    width: "48%",
  },

  actionShadow: {
    borderTopLeftRadius: CARD_RADIUS,
    borderTopRightRadius: CARD_BIG_RADIUS,
    borderBottomLeftRadius: CARD_RADIUS,
    borderBottomRightRadius: CARD_RADIUS,
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.3,
    shadowRadius: 14,
    elevation: 8,
  },

  actionGlass: {
    minHeight: 180,
    paddingHorizontal: 16,
    paddingTop: 36,
    paddingBottom: 14,
    justifyContent: "space-between",
    overflow: "hidden",
    borderTopLeftRadius: CARD_RADIUS-10,
    borderTopRightRadius: CARD_BIG_RADIUS,
    borderBottomLeftRadius: CARD_RADIUS-10,
    borderBottomRightRadius: CARD_RADIUS-10,
  },

  highlightCircle: {
    position: "absolute",
    top: -70,
    left: -26,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "rgba(255,255,255,0.18)",
  },

  iconBadge: {
    position: "absolute",
    top: -20,
    left: 14,
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 6,
  },

  actionImage: {
    position: "absolute",
    top: -35,
    left: 5,
    width: 100,
    height: 100,
    zIndex: 2,
  },

  actionTitle: {
    fontSize: Typography.body.fontSize + 5,
    fontFamily: "Outfit_800ExtraBold",
    marginTop: Spacing.xxxl,
    color: "#FFFFFF",
  },

  actionSubtitle: {
    fontSize: Typography.caption.fontSize + 1,
    fontFamily: "Outfit_600SemiBold",
    color: "rgba(255,255,255,0.85)",
    marginTop: Spacing.xs,
    lineHeight: 17,
  },

  actionArrowButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    marginTop: Spacing.sm,
    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.16,
    shadowRadius: 6,
    elevation: 4,
  },

  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.97 }],
  },

  /* BODY PROGRESS */

  progressPressable: {
    borderRadius: Radius.medium,
  },

  progressCard: {
    width: "100%",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.medium,
    backgroundColor: "#FFFFFF",
    shadowColor: "#4A55D6",
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.12,
    shadowRadius: 14,
    elevation: 5,
  },

  bodyProgressContent: {
    flexDirection: "row",
    alignItems: "center",
  },

  bodyIconOuter: {
    width: 66,
    height: 66,
    alignItems: "center",
    justifyContent: "center",
  },

  bodyIconRing: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: "#EEF1FF",
    alignItems: "center",
    justifyContent: "center",
  },

  bodyIconInner: {
    width: 46,
    height: 46,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    transform: [{ rotate: "-8deg" }],
    shadowColor: "#4A55D6",
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },

  bodyIconDot: {
    position: "absolute",
    top: 2,
    right: 4,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#7B97F2",
  },

  bodyIconDotSmall: {
    position: "absolute",
    bottom: 4,
    left: 2,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#B7C4FA",
  },

  bodyTextContainer: {
    flex: 1,
    marginLeft: Spacing.sm,
    marginRight: Spacing.sm,
  },

  bodyTitle: {
    color: Colors.light.text,
    fontSize: Typography.body.fontSize,
    fontFamily: "Outfit_800ExtraBold",
  },

  bodySubtitle: {
    color: Colors.light.textSecondary,
    fontSize: Typography.caption.fontSize - 1,
    fontFamily: "Outfit_500Medium",
    lineHeight: 16,
    marginTop: Spacing.xs,
  },

  bottomSpace: {
    height: 25,
  },
});
