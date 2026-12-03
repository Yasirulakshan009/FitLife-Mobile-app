
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  Pressable,
  ImageBackground,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";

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

const quickActions = [
  {
    title: "Food Scanner",
    subtitle: "Scan your meals",
    color: "#762BDB",
    secondColor: "#B36BFA",
    border: "#D6B4FF",
    glow: "#A75CFF",
    Icon: ScanLine,
  },
  {
    title: "AI Meal Ideas",
    subtitle: "Discover healthy meals",
    color: "#1557D6",
    secondColor: "#4E9CFF",
    border: "#9CC6FF",
    glow: "#4A91FF",
    Icon: Sparkles,
  },
  {
    title: "Food Diary",
    subtitle: "Manage your meals",
    color: "#D91470",
    secondColor: "#F45CA4",
    border: "#FFADD0",
    glow: "#FF4FA5",
    Icon: Utensils,
  },
  {
    title: "3D Body Avatar",
    subtitle: "Explore your body",
    color: "#007F9C",
    secondColor: "#25BCD0",
    border: "#8DE4ED",
    glow: "#32C8E5",
    Icon: PersonStanding,
  },
];

export default function HomeScreen() {
  const user = auth.currentUser;
  const userName = user?.displayName || "User";

  const [nutritionGoals, setNutritionGoals] =
    useState<NutritionGoals | null>(null);

  const [loadingGoals, setLoadingGoals] = useState(true);
  const [goalsError, setGoalsError] = useState(false);

  // Temporary intake values.
  // These will be connected to Food Diary later.
  const [consumedCalories] = useState(0);
  const [consumedProtein] = useState(0);
  const [consumedCarbs] = useState(0);
  const [consumedFat] = useState(0);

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

  const calorieProgress =
    nutritionGoals && nutritionGoals.dailyCalories > 0
      ? Math.min(
          (consumedCalories / nutritionGoals.dailyCalories) * 100,
          100
        )
      : 0;

  const remainingCalories = nutritionGoals
    ? Math.max(
        nutritionGoals.dailyCalories - consumedCalories,
        0
      )
    : 0;

  const getGreeting = () => {
    const hour = new Date().getHours();

    if (hour < 12) return "Good Morning";
    if (hour < 16) return "Good Afternoon";
    if (hour < 19) return "Good Evening";
    return "Good Night";
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <LinearGradient
        colors={[
          "#A9CCFF",
          "#C5DCFF",
          "#E1ECFF",
          "#F1F5FF",
          "#C5DCFF",
        ]}
        locations={[0, 0.12, 0.28, 0.60, 1]}
        style={styles.backgroundGradient}
        pointerEvents="none"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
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

        {/* Daily Nutrition Card */}
        <ImageBackground
          source={require("../../assets/images/daily-nutrition-girl.png")}
          style={styles.nutritionImageCard}
          imageStyle={styles.nutritionImage}
          resizeMode="cover"
        >
          <View
            pointerEvents="none"
            style={styles.nutritionDarkOverlay}
          />

          <View style={styles.nutritionOverlay}>
            {/* Card Header */}
            <View style={styles.cardHeader}>
              <Text style={styles.nutritionWhiteTitle}>
                Daily Nutrition
              </Text>

              <View style={styles.nutritionTodayBadge}>
                <Text style={styles.nutritionTodayLabel}>
                  TODAY
                </Text>
              </View>
            </View>

            {/* Daily Calories */}
            <Text style={styles.nutritionWhiteSubtitle}>
              Daily Calories
            </Text>

            {/* Daily Calories Value */}
            <Text style={styles.nutritionWhiteValue}>
            {loadingGoals
                ? "Loading..."
                : goalsError
                ? "Unable to load"
                : nutritionGoals
                ? (
                    <>
                    <Text style={styles.consumedBlue}>
                        {consumedCalories.toLocaleString()}
                    </Text>
                    {" / "}
                    {nutritionGoals.dailyCalories.toLocaleString()} kcal
                    </>
                )
                : "Not set yet"}
            </Text>

            {/* Calories Information */}
            <View style={styles.calorieInfoRow}>
            <Text style={styles.calorieInfoText}>
                Calories consumed
            </Text>

            <Text style={styles.calorieRemainingText}>
                {loadingGoals || goalsError || !nutritionGoals
                ? "--"
                : `${remainingCalories.toLocaleString()} left`}
            </Text>
            </View>

            {/* Calorie Progress Bar */}
            <View style={styles.nutritionProgressBackground}>
            <View
                style={[
                styles.nutritionProgressFill,
                { width: `${calorieProgress}%` },
                ]}
            />
            </View>

            {/* Macronutrients */}
            <View style={styles.macroContainer}>
              <View>
                <Text style={styles.nutritionMacroValue}>
                  <Text style={styles.consumedBlue}>
                    {consumedProtein}
                  </Text>
                  {nutritionGoals
                    ? ` / ${nutritionGoals.protein}g`
                    : " / --"}
                </Text>

                <Text style={styles.nutritionMacroLabel}>
                  Protein
                </Text>
              </View>

              <View>
                <Text style={styles.nutritionMacroValue}>
                  <Text style={styles.consumedBlue}>
                    {consumedCarbs}
                  </Text>
                  {nutritionGoals
                    ? ` / ${nutritionGoals.carbs}g`
                    : " / --"}
                </Text>

                <Text style={styles.nutritionMacroLabel}>
                  Carbs
                </Text>
              </View>

              <View>
                <Text style={styles.nutritionMacroValue}>
                  <Text style={styles.consumedBlue}>
                    {consumedFat}
                  </Text>
                  {nutritionGoals
                    ? ` / ${nutritionGoals.fat}g`
                    : " / --"}
                </Text>

                <Text style={styles.nutritionMacroLabel}>
                  Fat
                </Text>
              </View>
            </View>
          </View>
        </ImageBackground>

        {/* Quick Actions */}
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
                <LinearGradient
                  colors={[item.color, item.secondColor]}
                  locations={[0, 1]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={[
                    styles.actionGlass,
                    {
                      borderColor: item.border,
                      shadowColor: item.glow,
                    },
                  ]}
                >
                  <LinearGradient
                    pointerEvents="none"
                    colors={[
                      "rgba(255,255,255,0.42)",
                      "rgba(255,255,255,0.13)",
                      "rgba(255,255,255,0)",
                    ]}
                    locations={[0, 0.45, 1]}
                    start={{ x: 0.5, y: 0 }}
                    end={{ x: 0.5, y: 1 }}
                    style={styles.topShine}
                  />

                  <LinearGradient
                    pointerEvents="none"
                    colors={[
                      "rgba(255,255,255,0)",
                      "rgba(255,255,255,0.25)",
                      "rgba(255,255,255,0)",
                    ]}
                    locations={[0, 0.5, 1]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.diagonalShine}
                  />

                  <View style={styles.actionArrowContainer}>
                    <ArrowUpRight
                      size={20}
                      color="#FFFFFF"
                      strokeWidth={2.5}
                    />
                  </View>

                  <View style={styles.iconContainer}>
                    <Icon
                      size={24}
                      color={item.color}
                      strokeWidth={2.5}
                    />
                  </View>

                  <Text style={styles.actionTitle}>
                    {item.title}
                  </Text>

                  <Text style={styles.actionSubtitle}>
                    {item.subtitle}
                  </Text>
                </LinearGradient>
              </Pressable>
            );
          })}
        </View>

        {/* Body Progress */}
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
          <LinearGradient
            colors={["#FFFFFF", "#EAF4FF", "#DCEEFF"]}
            locations={[0, 0.5, 1]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.progressCard}
          >
            <View style={styles.bodyProgressContent}>
              <View style={styles.bodyIconContainer}>
                <ChartNoAxesColumnIncreasing
                  size={24}
                  color={Colors.light.primary}
                  strokeWidth={2.3}
                />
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
          </LinearGradient>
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

  backgroundGradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },

  scrollContent: {
    paddingHorizontal: Spacing.xl,
    paddingTop: 55,
    paddingBottom: 100,
  },

  // Header
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.xxl,
    marginTop: Spacing.sm,
  },

  greeting: {
    color: Colors.light.textSecondary,
    fontSize: Typography.body.fontSize - 1,
    fontWeight: "600",
  },

  userName: {
    color: Colors.light.text,
    fontSize: 29,
    fontWeight: "800",
    marginTop: Spacing.xs,
  },

  headerSubtitle: {
    color: Colors.light.textSecondary,
    fontSize: Typography.caption.fontSize + 1,
    fontWeight: "500",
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

  // Daily Nutrition Card
  nutritionImageCard: {
    width: "100%",
    height: 230,
    borderRadius: 25,
    overflow: "hidden",
    marginBottom: Spacing.xl,
    borderWidth: 1.5,
    borderColor: Colors.light.glassBorder,
    shadowColor: "#8749DB",
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 6,
  },

  nutritionImage: {
    borderRadius: 25,
  },

  nutritionDarkOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.38)",
    zIndex: 1,
  },

  nutritionOverlay: {
    flex: 1,
    padding: 15,
    justifyContent: "center",
    position: "relative",
    zIndex: 2,
  },

  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  nutritionWhiteTitle: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "800",
    textShadowColor: "rgba(0,0,0,0.65)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },

  nutritionTodayBadge: {
    backgroundColor: "rgba(255,255,255,0.20)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.55)",
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: Spacing.xs + 1,
  },

  nutritionTodayLabel: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },

  nutritionWhiteSubtitle: {
    color: "#FFFFFF",
    fontSize: Typography.caption.fontSize,
    fontWeight: "600",
    marginTop: Spacing.sm,
    textShadowColor: "rgba(0,0,0,0.7)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },

  nutritionWhiteValue: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "900",
    marginTop: Spacing.xs,
    textShadowColor: "rgba(0,0,0,0.7)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },

  consumedBlue: {
    color: "#60A5FA",
    fontWeight: "900",
  },

  nutritionProgressBackground: {
    height: 6,
    backgroundColor: "rgba(255, 255, 255, 0.41)",
    borderRadius: Radius.full,
    marginTop: Spacing.sm,
    overflow: "hidden",
  },

  nutritionProgressFill: {
    height: 6,
    backgroundColor: "#60A5FA",
    borderRadius: Radius.full,
  },

  nutritionMacroValue: {
    color: "#FFFFFF",
    fontSize: Typography.title.fontSize - 1,
    fontWeight: "800",
    textShadowColor: "rgba(0,0,0,0.7)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },

  nutritionMacroLabel: {
    color: "#FFFFFF",
    fontSize: Typography.caption.fontSize,
    fontWeight: "600",
    marginTop: Spacing.xs,
    textShadowColor: "rgba(0,0,0,0.7)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },

  macroContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: Spacing.md,
  },

  // Section Headers
  sectionHeader: {
    marginBottom: Spacing.md,
  },

  sectionTitle: {
    color: Colors.light.text,
    fontSize: Typography.title.fontSize,
    fontWeight: "800",
  },

  sectionSubtitle: {
    color: Colors.light.textSecondary,
    fontSize: Typography.caption.fontSize + 1,
    fontWeight: "600",
    marginTop: Spacing.xs,
  },

  // Quick Actions
  actionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: Spacing.md,
    marginBottom: Spacing.xxl + 3,
  },

  actionCard: {
    width: "48%",
  },

  actionGlass: {
    minHeight: 130,
    padding: Spacing.md + 1,
    borderRadius: Radius.medium + 5,
    borderWidth: 1.5,
    overflow: "hidden",
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.27,
    shadowRadius: 12,
    elevation: 7,
  },

  actionArrowContainer: {
    position: "absolute",
    top: Spacing.md + 1,
    right: Spacing.md + 1,
    zIndex: 5,
  },

  iconContainer: {
    width: 43,
    height: 43,
    borderRadius: Radius.medium - 4,
    backgroundColor: "rgba(255,255,255,0.9)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.95)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.sm,
    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
  },

  actionTitle: {
    fontSize: Typography.body.fontSize - 1,
    fontWeight: "800",
    color: "#FFFFFF",
  },

  actionSubtitle: {
    fontSize: Typography.caption.fontSize - 2,
    fontWeight: "500",
    color: "#FFFFFF",
    marginTop: Spacing.xs,
  },

  topShine: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 65,
  },

  diagonalShine: {
    position: "absolute",
    top: -65,
    left: 35,
    width: 65,
    height: 230,
    transform: [{ rotate: "25deg" }],
    opacity: 0.8,
  },

  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.97 }],
  },

  // Body Progress
  progressPressable: {
    borderRadius: Radius.medium,
  },

  progressCard: {
    width: "100%",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.medium,
    borderWidth: 1.2,
    borderColor: Colors.light.border,
    overflow: "hidden",
    shadowColor: Colors.light.primary,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.16,
    shadowRadius: 8,
    elevation: 4,
  },

  bodyProgressContent: {
    flexDirection: "row",
    alignItems: "center",
  },

  bodyIconContainer: {
    width: 44,
    height: 44,
    borderRadius: Radius.medium - 4,
    backgroundColor: Colors.light.primaryLight,
    borderWidth: 1,
    borderColor: Colors.light.border,
    alignItems: "center",
    justifyContent: "center",
  },

  bodyTextContainer: {
    flex: 1,
    marginLeft: Spacing.md,
    marginRight: Spacing.sm,
  },

  bodyTitle: {
    color: Colors.light.text,
    fontSize: Typography.body.fontSize,
    fontWeight: "800",
  },

  bodySubtitle: {
    color: Colors.light.textSecondary,
    fontSize: Typography.caption.fontSize - 1,
    fontWeight: "500",
    lineHeight: 16,
    marginTop: Spacing.xs,
  },

  bottomSpace: {
    height: 25,
  },

  calorieInfoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: Spacing.sm,
  },
  
  calorieInfoText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "600",
  },
  
  calorieRemainingText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
});
