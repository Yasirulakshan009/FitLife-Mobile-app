import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  Pressable,
  Image,
  ImageSourcePropType,
  Alert,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";
import Svg, { Circle, Path } from "react-native-svg";

import {
  UserRound,
  ArrowUpRight,
  ScanLine,
  Sparkles,
  Utensils,
  PersonStanding,
  Plus,
  Minus,
  Clock,
  Bell,
  Droplets,
} from "lucide-react-native";

import { Colors } from "../../theme/colors";
import { Spacing, Radius } from "../../theme/spacing";
import { Typography } from "../../theme/typography";
import GlassCard from "../../components/cards/GlassCard";

import {
  calculateBMI,
  getBMICategory,
  calculateBodyFat,
} from "../../utils/bodyCalculator";

import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../../services/firebase/firebaseConfig";

import {
  subscribeToDailyNutrition,
  subscribeToWaterIntake,
  changeWaterIntake,
  type DailyNutritionTotals,
} from "../../services/firebase/dailyNutritionService";

import { useNavigation } from "@react-navigation/native";

import FoodScannerScreen from "../food-scanner/FoodScannerScreen";
import AIMealIdeasScreen from "../meal-ideas/AIMealIdeasScreen";

const eatenImage = require("../../assets/images/nutrition/eaten.webp");
const goalImage = require("../../assets/images/nutrition/daily-goal.webp");
const bodyAvatarImage = require("../../assets/images/body-avatar-3d.webp");

interface NutritionGoals {
  dailyCalories: number;
  protein: number;
  carbs: number;
  fat: number;
  dailyWater: number;
}

interface PersonalDetails {
  age: number;
  height: number;
  currentWeight: number;
  targetWeight: number;
  gender: "Male" | "Female" | "Other";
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
    subtitle: "View Food Scanner page details",
    color: "#FF8FB1",
    secondColor: "#FF4F85",
    glow: "#FF5C8D",
    Icon: ScanLine,
    image: require("../../assets/images/actions/food-scanner.webp"),
  },
  {
    title: "AI Meal Ideas",
    subtitle: "Discover healthy meals",
    color: "#4A55D6",
    secondColor: "#7B97F2",
    glow: "#4A91FF",
    Icon: Sparkles,
    image: require("../../assets/images/actions/ai-meal-ideas.webp"),
  },
  {
    title: "Food Diary",
    subtitle: "Manage your meals",
    color: "#FF7E8B",
    secondColor: "#FFAE8A",
    glow: "#FF8A8A",
    Icon: Utensils,
    image: require("../../assets/images/actions/food-diary.webp"),
  },
  {
    title: "3D Body Avatar",
    subtitle: "Explore your body",
    color: "#6A62D6",
    secondColor: "#3D3A9E",
    glow: "#5B54C8",
    Icon: PersonStanding,
    image: require("../../assets/images/actions/body-avatar.webp"),
  },
];

const CARD_RADIUS = 15;
const CARD_BIG_RADIUS = 64;

const RING_SIZE = 120;
const RING_STROKE = 10;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const WAVE_HEIGHT = 12;
const WATER_TOP_COLOR = "#6F86EE";

function formatTime(date: Date) {
  return date.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
}

function getBMICategoryColor(category: string) {
  switch (category) {
    case "Underweight":
      return "#E49A43";
    case "Normal Weight":
      return "#35A77A";
    case "Overweight":
      return "#E49A43";
    case "Obese":
      return "#E05C68";
    default:
      return "#8A8FA8";
  }
}

function WaterBottle({ progress }: { progress: number }) {
  const percent = Math.round(progress * 100);

  return (
    <View style={styles.bottleArea}>
      <View style={styles.bottle}>
        {progress > 0 && (
          <View
            style={[
              styles.bottleWater,
              { height: `${progress * 100}%` },
            ]}
          >
            <LinearGradient
              colors={[WATER_TOP_COLOR, "#5367D9", "#3F48C4"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={styles.waterFill}
            />

            <Svg
              width="100%"
              height={WAVE_HEIGHT}
              viewBox="0 0 72 12"
              preserveAspectRatio="none"
              style={styles.waveSvg}
            >
              <Path
                d="M0 6 Q9 12 18 6 T36 6 T54 6 T72 6 L72 12 L0 12 Z"
                fill="#A9B8F8"
                opacity={0.55}
              />

              <Path
                d="M0 6 Q9 0 18 6 T36 6 T54 6 T72 6 L72 12 L0 12 Z"
                fill={WATER_TOP_COLOR}
              />
            </Svg>

            <View style={[styles.bubble, styles.bubbleOne]} />
            <View style={[styles.bubble, styles.bubbleTwo]} />
            <View style={[styles.bubble, styles.bubbleThree]} />
            <View style={[styles.bubble, styles.bubbleFour]} />
            <View style={[styles.bubble, styles.bubbleFive]} />
            <View style={[styles.bubble, styles.bubbleSix]} />
          </View>
        )}

        <View style={styles.bottleShine} />
        <View style={styles.bottleShineSmall} />

        <View pointerEvents="none" style={styles.bottlePercentWrap}>
          <Text
            style={[
              styles.bottlePercent,
              progress > 0.5
                ? styles.bottlePercentLight
                : styles.bottlePercentDark,
            ]}
          >
            {percent}
            <Text style={styles.bottlePercentSign}>%</Text>
          </Text>
        </View>
      </View>
    </View>
  );
}

export default function HomeScreen() {
  const [showFoodScanner, setShowFoodScanner] = useState(false);
  const [showMealIdeas, setShowMealIdeas] = useState(false);

  const navigation = useNavigation<any>();

  const user = auth.currentUser;
  const userName = user?.displayName || "User";

  const [nutritionGoals, setNutritionGoals] =
    useState<NutritionGoals | null>(null);

  const [personalDetails, setPersonalDetails] =
    useState<PersonalDetails | null>(null);

  const [loadingGoals, setLoadingGoals] = useState(true);
  const [goalsError, setGoalsError] = useState(false);

  // Live nutrition totals from Food Diary
  const [dailyTotals, setDailyTotals] =
    useState<DailyNutritionTotals>({
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      meals: {},
    });

  const consumedCalories = dailyTotals.calories;
  const consumedProtein = dailyTotals.protein;
  const consumedCarbs = dailyTotals.carbs;
  const consumedFat = dailyTotals.fat;

  // Water intake
  const [consumedWater, setConsumedWater] = useState(0);
  const [lastDrink, setLastDrink] = useState<Date | null>(null);
  const [waterUpdating, setWaterUpdating] = useState(false);

  // Local date in YYYY-MM-DD format
  const todayKey = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }, []);

  // Subscribe to user profile and nutrition goals
  useEffect(() => {
    if (!user?.uid) {
      setNutritionGoals(null);
      setPersonalDetails(null);
      setLoadingGoals(false);
      return;
    }

    setLoadingGoals(true);

    const userRef = doc(db, "users", user.uid);

    const unsubscribe = onSnapshot(
      userRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();

          const goals = data.nutritionGoals;
          const details = data.personalDetails;

          if (goals) {
            setNutritionGoals({
              dailyCalories: Number(goals.dailyCalories) || 0,
              protein: Number(goals.protein) || 0,
              carbs: Number(goals.carbs) || 0,
              fat: Number(goals.fat) || 0,
              dailyWater: Number(goals.dailyWater) || 0,
            });
          } else {
            setNutritionGoals(null);
          }

          if (details) {
            setPersonalDetails({
              age: Number(details.age) || 0,
              height: Number(details.height) || 0,
              currentWeight: Number(
                details.currentWeight ?? details.weight
              ) || 0,
              targetWeight: Number(details.targetWeight) || 0,
              gender: details.gender,
            });
          } else {
            setPersonalDetails(null);
          }
        } else {
          setNutritionGoals(null);
          setPersonalDetails(null);
        }

        setGoalsError(false);
        setLoadingGoals(false);
      },
      (error) => {
        console.log("Home data loading error:", error);
        setGoalsError(true);
        setLoadingGoals(false);
      }
    );

    return unsubscribe;
  }, [user?.uid]);

  // Subscribe to today's meals and water intake
  useEffect(() => {
    if (!user?.uid) {
      setDailyTotals({
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0,
        meals: {},
      });

      setConsumedWater(0);
      setLastDrink(null);
      return;
    }

    const unsubscribeNutrition = subscribeToDailyNutrition(
      todayKey,
      setDailyTotals,
      (error) => {
        console.log("Daily nutrition subscription error:", error);
      }
    );

    const unsubscribeWater = subscribeToWaterIntake(
      todayKey,
      (water) => {
        setConsumedWater(Number(water.amountMl) || 0);

        const timestamp = water.updatedAt as
          | { toDate?: () => Date }
          | null;

        setLastDrink(
          timestamp?.toDate ? timestamp.toDate() : null
        );
      },
      (error) => {
        console.log("Water intake subscription error:", error);

        Alert.alert(
          "Water Loading Error",
          error.message || "Could not load today's water intake."
        );
      }
    );

    return () => {
      unsubscribeNutrition();
      unsubscribeWater();
    };
  }, [user?.uid, todayKey]);

  const calorieGoal = nutritionGoals?.dailyCalories || 0;

  const calorieProgress =
    calorieGoal > 0
      ? Math.min(
          Math.max(consumedCalories / calorieGoal, 0),
          1
        )
      : 0;

  const remainingCalories = Math.max(
    calorieGoal - consumedCalories,
    0
  );

  const waterGoal = nutritionGoals?.dailyWater || 0;

  const waterProgress =
    waterGoal > 0
      ? Math.min(consumedWater / waterGoal, 1)
      : 0;

  const waterRemaining = Math.max(
    waterGoal - consumedWater,
    0
  );

  const goalReached =
    waterGoal > 0 && waterRemaining === 0;

  const bmi = useMemo(() => {
    if (!personalDetails) return null;

    if (
      personalDetails.currentWeight <= 0 ||
      personalDetails.height <= 0
    ) {
      return null;
    }

    return calculateBMI(
      personalDetails.currentWeight,
      personalDetails.height
    );
  }, [personalDetails]);

  const bmiCategory =
    bmi !== null ? getBMICategory(bmi) : null;

  const bmiCategoryColor =
    bmiCategory !== null
      ? getBMICategoryColor(bmiCategory)
      : "#8A8FA8";

  const bodyFat = useMemo(() => {
    if (bmi === null || !personalDetails) {
      return null;
    }

    if (
      personalDetails.age < 18 ||
      personalDetails.age > 100
    ) {
      return null;
    }

    return calculateBodyFat(
      bmi,
      personalDetails.age,
      personalDetails.gender
    );
  }, [bmi, personalDetails]);

  const getGreeting = () => {
    const hour = new Date().getHours();

    if (hour < 12) return "Good Morning";
    if (hour < 16) return "Good Afternoon";
    if (hour < 19) return "Good Evening";

    return "Good Night";
  };

  const renderMacro = (
    title: string,
    consumed: number,
    goal: number | undefined,
    color: string,
    trackColor: string
  ) => {
    const progress =
      goal && goal > 0
        ? Math.min(consumed / goal, 1)
        : 0;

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
                width: `${progress * 100}%`,
                backgroundColor: color,
              },
            ]}
          />
        </View>

        <View style={styles.macroValueRow}>
          <Text style={styles.macroConsumed}>
            {Math.round(consumed)}g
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

  // Add 200ml water and update UI
  const addWater = async () => {
    if (!auth.currentUser) {
      Alert.alert(
        "Login Required",
        "Please log in again."
      );
      return;
    }

    if (waterUpdating) return;

    try {
      setWaterUpdating(true);

      await changeWaterIntake(todayKey, 200);

      // Firestore subscription updates the displayed amount.
      // This also updates the last-drink time immediately.
      setLastDrink(new Date());
    } catch (error: any) {
      console.log("Water adding error:", error);

      Alert.alert(
        "Water Update Failed",
        error?.message ||
          "Unable to save water intake."
      );
    } finally {
      setWaterUpdating(false);
    }
  };

  // Remove 200ml water
  const removeWater = async () => {
    if (
      !auth.currentUser ||
      consumedWater <= 0 ||
      waterUpdating
    ) {
      return;
    }

    try {
      setWaterUpdating(true);

      await changeWaterIntake(todayKey, -200);
    } catch (error: any) {
      console.log("Water removing error:", error);

      Alert.alert(
        "Water Update Failed",
        error?.message ||
          "Unable to update water intake."
      );
    } finally {
      setWaterUpdating(false);
    }
  };

  return (
    <View style={styles.container}>
      <FoodScannerScreen
        visible={showFoodScanner}
        onClose={() => setShowFoodScanner(false)}
        onPhotoSelected={(photoUri) => {
          navigation.navigate("FoodDetails", { photoUri });
        }}
      />

      <AIMealIdeasScreen
        visible={showMealIdeas}
        onClose={() => setShowMealIdeas(false)}
      />

      <StatusBar barStyle="dark-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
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

        <GlassCard style={styles.nutritionCard}>
          <View style={styles.nutritionHeader}>
            <Text style={styles.nutritionTitle}>
              Daily Nutrition
            </Text>
          </View>

          <View style={styles.nutritionMain}>
            <View style={styles.calorieInfo}>
              <View style={styles.calorieRow}>
                <View style={styles.eatenIndicator} />

                <View>
                  <Text style={styles.calorieLabel}>
                    Eaten
                  </Text>

                  <View style={styles.calorieValueRow}>
                    <Image
                      source={eatenImage}
                      style={styles.calorieEmoji}
                      resizeMode="contain"
                    />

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

              <View style={styles.calorieRow}>
                <View style={styles.goalIndicator} />

                <View>
                  <Text style={styles.calorieLabel}>
                    Target Weight
                  </Text>

                  <View style={styles.calorieValueRow}>
                    <Image
                      source={goalImage}
                      style={styles.calorieEmoji}
                      resizeMode="contain"
                    />

                    <Text style={styles.goalValue}>
                      {loadingGoals
                        ? "..."
                        : goalsError ||
                          !personalDetails ||
                          personalDetails.targetWeight <= 0
                        ? "--"
                        : personalDetails.targetWeight}
                    </Text>

                    <Text style={styles.calorieUnit}>
                      kg
                    </Text>
                  </View>
                </View>
              </View>
            </View>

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
                    CIRCUMFERENCE * calorieProgress
                  }
                  rotation="-90"
                  origin={`${RING_SIZE / 2}, ${RING_SIZE / 2}`}
                />

                {calorieProgress > 0 &&
                  (() => {
                    const center = RING_SIZE / 2;

                    const angle =
                      -Math.PI / 2 +
                      2 * Math.PI * calorieProgress;

                    const markerX =
                      center +
                      RING_RADIUS * Math.cos(angle);

                    const markerY =
                      center +
                      RING_RADIUS * Math.sin(angle);

                    return (
                      <>
                        <Circle
                          cx={markerX}
                          cy={markerY}
                          r={8}
                          fill="#FFFFFF"
                        />

                        <Circle
                          cx={markerX}
                          cy={markerY}
                          r={3}
                          fill="#5145D9"
                        />
                      </>
                    );
                  })()}
              </Svg>

              <View style={styles.ringCenter}>
                <Text style={styles.ringNumber}>
                  {loadingGoals ||
                  goalsError ||
                  !nutritionGoals
                    ? "--"
                    : remainingCalories.toLocaleString()}
                </Text>

                <Text style={styles.ringLabel}>
                  kcal left
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.nutritionDivider} />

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
        </GlassCard>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>
              Quick Actions
            </Text>

            <Text style={styles.sectionSubtitle}>
              Explore FitLife
            </Text>
          </View>
        </View>

        <View style={styles.actionGrid}>
          {quickActions.map((item, index) => (
            <Pressable
              key={index}
              style={({ pressed }) => [
                styles.actionCard,
                pressed && styles.pressed,
              ]}
              onPress={() => {
                if (item.title === "Food Scanner") {
                  setShowFoodScanner(true);
                } else if (item.title === "AI Meal Ideas") {
                  setShowMealIdeas(true);
                }
              }}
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
                  colors={[
                    item.color,
                    item.secondColor,
                  ]}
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

              <Image
                source={item.image}
                style={styles.actionImage}
                resizeMode="contain"
              />
            </Pressable>
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Water
          </Text>

          <View style={styles.linkRow}>
            <Droplets
              size={17}
              color="#536FE0"
            />

            <Text style={styles.linkText}>
              Today
            </Text>
          </View>
        </View>

        <GlassCard style={styles.waterCard}>
          <View style={styles.waterCardContent}>
            <View style={styles.waterInfo}>
              <View style={styles.waterAmountRow}>
                <Text style={styles.waterAmount}>
                  {consumedWater.toLocaleString()}
                </Text>

                <Text style={styles.waterAmountUnit}>
                  ml
                </Text>
              </View>

              <Text style={styles.waterGoalText}>
                of daily goal{" "}
                {waterGoal > 0
                  ? `${(waterGoal / 1000).toFixed(1)}L`
                  : "--"}
              </Text>

              <View style={styles.waterDivider} />

              <View style={styles.waterStatusRow}>
                <Clock
                  size={17}
                  color="#8A8FA8"
                />

                <Text style={styles.waterStatusText}>
                  {lastDrink
                    ? `Last drink ${formatTime(lastDrink)}`
                    : "No drinks yet"}
                </Text>
              </View>

              <View style={styles.waterStatusRow}>
                <Bell
                  size={17}
                  color={
                    goalReached
                      ? "#35A77A"
                      : "#E5386D"
                  }
                />

                <Text
                  style={[
                    styles.waterMessage,
                    goalReached
                      ? styles.waterMessageSuccess
                      : styles.waterMessageWarning,
                  ]}
                >
                  {goalReached
                    ? "Daily goal reached!"
                    : consumedWater === 0
                    ? "Your bottle is empty, refill it!"
                    : `${waterRemaining.toLocaleString()} ml to go`}
                </Text>
              </View>
            </View>

            <View style={styles.waterControls}>
              <Pressable
                onPress={addWater}
                disabled={waterUpdating}
                style={({ pressed }) => [
                  styles.waterControlButton,
                  waterUpdating && styles.disabledButton,
                  pressed && styles.pressed,
                ]}
              >
                <Plus
                  size={20}
                  color="#4A55D6"
                  strokeWidth={2.6}
                />
              </Pressable>

              <Pressable
                onPress={removeWater}
                disabled={
                  consumedWater === 0 || waterUpdating
                }
                style={({ pressed }) => [
                  styles.waterControlButton,
                  (consumedWater === 0 || waterUpdating) &&
                    styles.disabledButton,
                  pressed && styles.pressed,
                ]}
              >
                <Minus
                  size={20}
                  color="#4A55D6"
                  strokeWidth={2.6}
                />
              </Pressable>
            </View>

            <WaterBottle progress={waterProgress} />
          </View>
        </GlassCard>

        <View style={styles.sectionGap} />

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Body measurement
          </Text>
        </View>

        <View style={styles.measurementWrapper}>
          <GlassCard style={styles.measurementCard}>
            <View>
              <Text style={styles.measurementLabel}>
                Weight
              </Text>

              <View style={styles.weightValueRow}>
                <Text style={styles.weightValue}>
                  {loadingGoals
                    ? "--"
                    : personalDetails?.currentWeight ?? "--"}
                </Text>

                <Text style={styles.weightUnit}>
                  kg
                </Text>
              </View>
            </View>

            <View style={styles.measurementDivider} />

            <View style={styles.measurementStats}>
              <View
                style={[
                  styles.measurementStat,
                  styles.statStart,
                ]}
              >
                <Text style={styles.statValue}>
                  {personalDetails?.height
                    ? personalDetails.height
                    : "--"}

                  <Text style={styles.statUnit}>
                    {" "}cm
                  </Text>
                </Text>

                <Text style={styles.statLabel}>
                  Height
                </Text>
              </View>

              <View
                style={[
                  styles.measurementStat,
                  styles.statMiddle,
                ]}
              >
                <Text style={styles.statValue}>
                  {bmi !== null ? bmi : "--"}

                  <Text style={styles.statUnit}>
                    {" "}BMI
                  </Text>
                </Text>

                <Text
                  style={[
                    styles.statLabel,
                    { color: bmiCategoryColor },
                  ]}
                >
                  {bmiCategory || "BMI"}
                </Text>
              </View>

              <View
                style={[
                  styles.measurementStat,
                  styles.statEnd,
                ]}
              >
                <Text style={styles.statValue}>
                  {bodyFat !== null
                    ? `${bodyFat}%`
                    : "--"}
                </Text>

                <Text style={styles.statLabel}>
                  Body fat (est.)
                </Text>
              </View>
            </View>
          </GlassCard>

          <Image
            source={bodyAvatarImage}
            style={styles.bodyAvatar}
            resizeMode="contain"
            pointerEvents="none"
          />
        </View>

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
    paddingBottom: 100,
  },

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

  nutritionCard: {
    marginBottom: Spacing.xxl,
    borderRadius: 10,
    borderTopRightRadius: 90,
  },

  nutritionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  nutritionTitle: {
    color: "#20243A",
    fontSize: 20,
    fontFamily: "Outfit_700Bold",
    marginBottom: 20,
  },

  nutritionMain: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  calorieInfo: {
    flex: 1,
    justifyContent: "center",
    gap: 15,
    paddingTop: 8,
  },

  calorieRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  eatenIndicator: {
    width: 5,
    height: 50,
    borderRadius: 5,
    backgroundColor: "#4A55D6",
    marginRight: 10,
  },

  goalIndicator: {
    width: 5,
    height: 50,
    borderRadius: 5,
    backgroundColor: "#FF5C8D",
    marginRight: 10,
  },

  calorieLabel: {
    color: "#656B85",
    fontSize: 15,
    fontFamily: "Outfit_600SemiBold",
    marginBottom: 3,
  },

  calorieValueRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },

  calorieEmoji: {
    width: 26,
    height: 20,
  },

  calorieValue: {
    color: "#000000",
    fontSize: 22,
    fontFamily: "Outfit_600SemiBold",
  },

  goalValue: {
    color: "#000000",
    fontSize: 22,
    fontFamily: "Outfit_600SemiBold",
  },

  calorieUnit: {
    color: "#656B85",
    fontSize: 12,
    fontFamily: "Outfit_500Medium",
  },

  ringContainer: {
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: "center",
    justifyContent: "center",
  },

  ringCenter: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },

  ringNumber: {
    color: "#4A55D6",
    fontSize: 27,
    fontFamily: "Outfit_600SemiBold",
  },

  ringLabel: {
    color: "#656B85",
    fontSize: 12,
    fontFamily: "Outfit_500Medium",
  },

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
    fontSize: 14,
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

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
    marginTop: 2,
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

  sectionGap: {
    height: Spacing.xl,
  },

  linkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  linkText: {
    color: "#536FE0",
    fontSize: 15,
    fontFamily: "Outfit_500Medium",
  },

  actionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 50,
    marginTop: 22,
    marginBottom: Spacing.xxl + 3,
  },

  actionCard: {
    width: "46%",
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
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 14,
  },

  actionGlass: {
    minHeight: 190,
    paddingHorizontal: 16,
    paddingTop: 36,
    paddingBottom: 14,
    justifyContent: "space-between",
    overflow: "hidden",
    borderTopLeftRadius: CARD_RADIUS,
    borderTopRightRadius: CARD_BIG_RADIUS,
    borderBottomLeftRadius: CARD_RADIUS,
    borderBottomRightRadius: CARD_RADIUS,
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
    marginTop: Spacing.xxxl + 5,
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
    elevation: 4,
  },

  waterCard: {
    borderRadius: 10,
    borderTopRightRadius: 70,
  },

  waterCardContent: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 190,
  },

  waterInfo: {
    flex: 1,
    paddingRight: 6,
  },

  waterAmountRow: {
    flexDirection: "row",
    alignItems: "baseline",
  },

  waterAmount: {
    color: "#4A55D6",
    fontSize: 44,
    fontFamily: "Outfit_600SemiBold",
  },

  waterAmountUnit: {
    color: "#4A55D6",
    fontSize: 22,
    fontFamily: "Outfit_500Medium",
    marginLeft: 5,
  },

  waterGoalText: {
    color: "#252B50",
    fontSize: 14,
    fontFamily: "Outfit_500Medium",
    marginTop: 2,
  },

  waterDivider: {
    height: 1,
    backgroundColor: "#E6E9F4",
    marginVertical: 16,
  },

  waterStatusRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginBottom: 9,
  },

  waterStatusText: {
    color: "#8A8FA8",
    fontSize: 13,
    fontFamily: "Outfit_500Medium",
    flex: 1,
  },

  waterMessage: {
    fontSize: 13,
    fontFamily: "Outfit_600SemiBold",
    flex: 1,
  },

  waterMessageSuccess: {
    color: "#35A77A",
  },

  waterMessageWarning: {
    color: "#E5386D",
  },

  waterControls: {
    height: 130,
    justifyContent: "space-between",
    marginHorizontal: 8,
  },

  waterControlButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
    shadowColor: "#4A55D6",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.18,
    shadowRadius: 8,
  },

  disabledButton: {
    opacity: 0.35,
  },

  bottleArea: {
    width: 84,
    height: 190,
    alignItems: "center",
    justifyContent: "center",
  },

  bottle: {
    width: 78,
    height: 182,
    borderRadius: 39,
    borderWidth: 3,
    borderColor: "#DDE3F8",
    backgroundColor: "#EEF1FF",
    overflow: "hidden",
    position: "relative",
  },

  bottleWater: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    overflow: "hidden",
  },

  waterFill: {
    position: "absolute",
    top: WAVE_HEIGHT / 2,
    left: 0,
    right: 0,
    bottom: 0,
  },

  waveSvg: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
  },

  bubble: {
    position: "absolute",
    backgroundColor: "rgba(255,255,255,0.85)",
    borderRadius: 20,
  },

  bubbleOne: {
    width: 5,
    height: 5,
    left: 15,
    top: 32,
  },

  bubbleTwo: {
    width: 4,
    height: 4,
    right: 17,
    top: 48,
  },

  bubbleThree: {
    width: 6,
    height: 6,
    left: 29,
    top: 66,
  },

  bubbleFour: {
    width: 4,
    height: 4,
    right: 13,
    top: 89,
  },

  bubbleFive: {
    width: 5,
    height: 5,
    left: 12,
    top: 110,
  },

  bubbleSix: {
    width: 3,
    height: 3,
    right: 25,
    top: 125,
  },

  bottleShine: {
    position: "absolute",
    top: 19,
    left: 9,
    width: 5,
    height: 85,
    borderRadius: 5,
    backgroundColor: "rgba(255,255,255,0.55)",
  },

  bottleShineSmall: {
    position: "absolute",
    top: 30,
    right: 10,
    width: 3,
    height: 42,
    borderRadius: 5,
    backgroundColor: "rgba(255,255,255,0.3)",
  },

  bottlePercentWrap: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: "center",
    justifyContent: "center",
  },

  bottlePercent: {
    fontSize: 26,
    fontFamily: "Outfit_600SemiBold",
  },

  bottlePercentLight: {
    color: "#FFFFFF",
  },

  bottlePercentDark: {
    color: "#4A55D6",
  },

  bottlePercentSign: {
    fontSize: 16,
    fontFamily: "Outfit_500Medium",
  },

  measurementWrapper: {
    position: "relative",
    overflow: "visible",
    marginBottom: Spacing.xxl,
  },

  measurementCard: {
    borderRadius: 10,
    borderTopRightRadius: 70,
    marginBottom: 0,
  },

  bodyAvatar: {
    position: "absolute",
    width: 180,
    height: 190,
    right: 10,
    bottom: 70,
    zIndex: 10,
  },

  measurementLabel: {
    color: "#252B50",
    fontSize: 15,
    fontFamily: "Outfit_500Medium",
  },

  weightValueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    marginTop: 4,
  },

  weightValue: {
    color: "#4A55D6",
    fontSize: 50,
    fontFamily: "Outfit_600SemiBold",
  },

  weightUnit: {
    color: "#4A55D6",
    fontSize: 22,
    fontFamily: "Outfit_500Medium",
    marginLeft: 6,
  },

  measurementDivider: {
    height: 1,
    backgroundColor: "#E6E9F4",
    marginVertical: 20,
  },

  measurementStats: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  measurementStat: {
    flex: 1,
  },

  statStart: {
    alignItems: "flex-start",
  },

  statMiddle: {
    alignItems: "flex-start",
    paddingLeft: 8,
  },

  statEnd: {
    alignItems: "flex-end",
  },

  statValue: {
    color: "#252B50",
    fontSize: 19,
    fontFamily: "Outfit_500Medium",
  },

  statUnit: {
    color: "#252B50",
    fontSize: 15,
    fontFamily: "Outfit_400Regular",
  },

  statLabel: {
    color: "#8A8FA8",
    fontSize: 15,
    fontFamily: "Outfit_400Regular",
    marginTop: 4,
  },

  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.97 }],
  },

  bottomSpace: {
    height: 25,
  },
});