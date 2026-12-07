import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  Pressable,
  Image,
  ImageSourcePropType,
  Dimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
  Animated,
  Easing,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";

import {
  CalendarDays,
  Flame,
  Plus,
  Utensils,
  ChevronLeft,
  ChevronRight,
} from "lucide-react-native";

import { Colors } from "../../theme/colors";
import { Typography } from "../../theme/typography";
import { auth, db } from "../../services/firebase/firebaseConfig";
import { doc, onSnapshot } from "firebase/firestore";
import MealDetailsScreen from "./MealDetailsScreen";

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

interface NutritionGoals {
  dailyCalories: number;
  protein: number;
  carbs: number;
  fat: number;
  dailyWater: number;
}

interface NutritionTip {
  title: string;
  description: string;
  examples: string;
  image: ImageSourcePropType;
}

type ViewRef = React.ComponentRef<typeof View>;

type MealTransition = {
  mealId: string;
  rect: { x: number; y: number; width: number; height: number };
  gradient: readonly [string, string];
  image?: ImageSourcePropType;
};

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
    image: require("../../assets/images/meals/breakfast.webp"),
  },
  {
    id: "lunch",
    title: "Lunch",
    isLogged: false,
    gradient: ["#4A55D6", "#7B97F2"],
    glow: "#4A91FF",
    buttonColor: "#3442B7",
    image: require("../../assets/images/meals/lunch.webp"),
  },
  {
    id: "snacks",
    title: "Snacks",
    isLogged: false,
    gradient: ["#FF8FB1", "#F5447C"],
    glow: "#FF5C8D",
    buttonColor: "#E93670",
    image: require("../../assets/images/meals/snack.webp"),
  },
  {
    id: "dinner",
    title: "Dinner",
    isLogged: false,
    gradient: ["#6A62D6", "#3D3A9E"],
    glow: "#5B54C8",
    buttonColor: "#302B86",
    image: require("../../assets/images/meals/dinner.webp"),
  },
];

const CARD_RADIUS = 10;
const CARD_BIG_RADIUS = 64;

const PRIMARY = "#4A55D6";
const CONSUMED_COLOR = "#E85E9B";
const GOAL_COLOR = "#4A55D6";

const SCREEN_WIDTH = Dimensions.get("window").width;
const SCREEN_HEIGHT = Dimensions.get("window").height;
const TIP_CARD_WIDTH = SCREEN_WIDTH - 40;

const OPEN_DURATION = 1200;
const CLOSE_DURATION = 1000;

const nutritionTips: NutritionTip[] = [
  {
    title: "Eat Enough Protein",
    description:
      "Include protein-rich foods in your daily meals to support muscle growth and recovery.",
    examples: "Eggs  •  Fish  •  Chicken  •  Milk",
    image: require("../../assets/images/nutrition-tips/protein.webp"),
  },
  {
    title: "Build Balanced Meals",
    description:
      "Include carbohydrates, protein and healthy fats to maintain a balanced diet.",
    examples: "Rice  •  Eggs  •  Vegetables  •  Fish",
    image: require("../../assets/images/nutrition-tips/balanced-meal.webp"),
  },
  {
    title: "Choose Healthy Calories",
    description:
      "Choose nutrient-rich foods to meet your daily calorie needs and support your fitness goals.",
    examples: "Nuts  •  Avocado  •  Milk  •  Peanut Butter",
    image: require("../../assets/images/nutrition-tips/healthy-calories.webp"),
  },
  {
    title: "Eat More Fruits & Vegetables",
    description:
      "Fruits and vegetables provide important vitamins, minerals and fibre for good health.",
    examples: "Banana  •  Apple  •  Carrot  •  Green Vegetables",
    image: require("../../assets/images/nutrition-tips/fruits-vegetables.webp"),
  },
];

const getDateKey = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatWater = (value: number) => {
  return `${(value / 1000).toFixed(1)} L`;
};

/**
 * Meal card -> details page transition.
 *
 * progress 0 -> 1:
 *  0.00 - 0.40  the card's gradient shape grows to fill the screen
 *  0.05 - 0.30  page content becomes visible
 *  0.00 - 1.00  the white panel slides up from the bottom
 *  0.40 - 0.90  the blue gradient hero fades out, the food photo fades in
 *
 * Closing plays the exact same thing in reverse.
 */

function MealTransitionOverlay({
  transition,
  progress,
  size,
  date,
  onBack,
}: {
  transition: MealTransition;
  progress: Animated.Value;
  size: { width: number; height: number };
  date: string;
  onBack: () => void;
}) {
  const { rect } = transition;

  const lerp = (from: number, to: number) =>
    progress.interpolate({
      inputRange: [0, 1],
      outputRange: [from, to],
      extrapolate: "clamp",
    });

  const detailsOpacity = progress.interpolate({
    inputRange: [0, 0.12, 0.25],
    outputRange: [0, 0.7, 1],
    extrapolate: "clamp",
  });

  const gradientOpacity = progress.interpolate({
    inputRange: [0, 0.28, 0.65],
    outputRange: [1, 1, 0],
    extrapolate: "clamp",
  });

  const heroOpacity = progress.interpolate({
    inputRange: [0, 0.1, 0.4],
    outputRange: [0, 0.45, 1],
    extrapolate: "clamp",
  });

  const panelTranslateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [size.height, 0],
    extrapolate: "clamp",
  });

  return (
    <>
      {/* Expanding meal card */}
      <Animated.View
        pointerEvents="none"
        style={{
          position: "absolute",
          left: lerp(rect.x, 0),
          top: lerp(rect.y, 0),
          width: lerp(rect.width, size.width),
          height: lerp(rect.height, size.height),
          borderTopLeftRadius: lerp(CARD_RADIUS, 0),
          borderTopRightRadius: lerp(CARD_BIG_RADIUS, 0),
          borderBottomLeftRadius: lerp(CARD_RADIUS, 0),
          borderBottomRightRadius: lerp(CARD_RADIUS, 0),
          overflow: "hidden",
          backgroundColor: transition.gradient[0],
          zIndex: 30,
          elevation: 30,
        }}
      >
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            { opacity: gradientOpacity },
          ]}
        >
          <LinearGradient
            colors={transition.gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />

          <View
            style={{
              position: "absolute",
              top: -76,
              left: -30,
              width: 140,
              height: 140,
              borderRadius: 70,
              backgroundColor: "rgba(255,255,255,0.16)",
            }}
          />
        </Animated.View>
      </Animated.View>

      {/* Full-width details screen */}
      <Animated.View
        pointerEvents="box-none"
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: size.width,
          height: size.height,
          opacity: detailsOpacity,
          zIndex: 31,
          elevation: 31,
        }}
      >
        <MealDetailsScreen
          mealId={transition.mealId}
          date={date}
          onBack={onBack}
          panelTranslateY={panelTranslateY}
          heroOpacity={heroOpacity}
        />
      </Animated.View>
    </>
  );
}


export default function NutritionScreen() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [calendarVisible, setCalendarVisible] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(new Date());

  const [goals, setGoals] = useState<NutritionGoals>({
    dailyCalories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    dailyWater: 0,
  });

  const [loadingGoals, setLoadingGoals] = useState(true);
  const [tipIndex, setTipIndex] = useState(0);

  // Meal open / close transition
  const rootRef = useRef<ViewRef>(null);
  const cardRefs = useRef<Record<string, ViewRef | null>>({});
  const [rootSize, setRootSize] = useState({
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  });
  const [transition, setTransition] = useState<MealTransition | null>(null);
  const progress = useRef(new Animated.Value(0)).current;

  const tipsScrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const todayKey = getDateKey(new Date());
  const selectedDateKey = getDateKey(selectedDate);
  const isToday = selectedDateKey === todayKey;

  useEffect(() => {
    const user = auth.currentUser;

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
          const nutrition = data.nutritionGoals || {};

          setGoals({
            dailyCalories: Number(nutrition.dailyCalories) || 0,
            protein: Number(nutrition.protein) || 0,
            carbs: Number(nutrition.carbs) || 0,
            fat: Number(nutrition.fat) || 0,
            dailyWater: Number(nutrition.dailyWater) || 0,
          });
        }

        setLoadingGoals(false);
      },
      (error) => {
        console.log("Nutrition goals error:", error);
        setLoadingGoals(false);
      }
    );

    return unsubscribe;
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      const nextIndex = (tipIndex + 1) % nutritionTips.length;

      tipsScrollRef.current?.scrollTo({
        x: nextIndex * TIP_CARD_WIDTH,
        y: 0,
        animated: true,
      });

      setTipIndex(nextIndex);
    }, 10000);

    return () => clearTimeout(timer);
  }, [tipIndex]);

  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const adjustedFirstDay = firstDay === 0 ? 6 : firstDay - 1;

    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const days: (number | null)[] = [];

    for (let i = 0; i < adjustedFirstDay; i++) {
      days.push(null);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day);
    }

    return days;
  }, [calendarMonth]);

  const changeSelectedDate = (amount: number) => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + amount);

    if (getDateKey(newDate) > todayKey) {
      return;
    }

    setSelectedDate(newDate);
    setCalendarMonth(newDate);
  };

  const selectCalendarDate = (day: number) => {
    const newDate = new Date(
      calendarMonth.getFullYear(),
      calendarMonth.getMonth(),
      day
    );

    if (getDateKey(newDate) > todayKey) {
      return;
    }

    setSelectedDate(newDate);
    setCalendarVisible(false);
  };

  const changeCalendarMonth = (amount: number) => {
    const newMonth = new Date(
      calendarMonth.getFullYear(),
      calendarMonth.getMonth() + amount,
      1
    );

    const currentMonth = new Date();
    currentMonth.setDate(1);

    if (newMonth > currentMonth) {
      return;
    }

    setCalendarMonth(newMonth);
  };

  const handleTipSwipe = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / TIP_CARD_WIDTH);

    const safeIndex = Math.max(0, Math.min(index, nutritionTips.length - 1));

    setTipIndex(safeIndex);
  };

  // Open: measure the pressed card and expand it to full screen
  const openMeal = (meal: Meal) => {
    if (transition) return;
  
    const card = cardRefs.current[meal.id];
    const root = rootRef.current;
  
    if (!card || !root) return;
  
    root.measureInWindow((rootX, rootY) => {
      card.measureInWindow((x, y, width, height) => {
        progress.stopAnimation();
        progress.setValue(0);
  
        setTransition({
          mealId: meal.id,
          rect: {
            x: x - rootX,
            y: y - rootY,
            width,
            height,
          },
          gradient: meal.gradient,
          image: meal.image,
        });
  
        requestAnimationFrame(() => {
          Animated.timing(progress, {
            toValue: 1,
            duration: OPEN_DURATION,
            easing: Easing.bezier(0.22, 1, 0.36, 1),
            useNativeDriver: false,
          }).start();
        });
      });
    });
  };
  // Close: play the same animation in reverse, then remove the overlay
  const closeMeal = () => {
    progress.stopAnimation();
  
    Animated.timing(progress, {
      toValue: 0,
      duration: CLOSE_DURATION,
      easing: Easing.bezier(0.4, 0, 0.2, 1),
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (finished) {
        setTransition(null);
      }
    });
  };

  const consumedCalories = 0;
  const consumedProtein = 0;
  const consumedCarbs = 0;
  const consumedFat = 0;
  const consumedWater = 0;

  const displayMonth = calendarMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const renderNutrientRow = (
    label: string,
    consumed: string,
    goal: string,
    color: string
  ) => (
    <View style={styles.nutrientRow}>
      <View style={styles.nutrientNameContainer}>
        <View style={[styles.nutrientDot, { backgroundColor: color }]} />
        <Text style={styles.nutrientLabel}>{label}</Text>
      </View>

      <View style={styles.nutrientValues}>
        <View style={styles.valueColumn}>
          <Text style={styles.valueHeading}>Consumed</Text>
          <Text style={styles.consumedValue}>{consumed}</Text>
        </View>

        <View style={styles.valueColumn}>
          <Text style={styles.valueHeading}>Goal</Text>
          <Text style={styles.goalValue}>{goal}</Text>
        </View>
      </View>
    </View>
  );

  return (
    <View
      ref={rootRef}
      collapsable={false}
      style={styles.root}
      onLayout={(e) => setRootSize(e.nativeEvent.layout)}
    >
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.header}>
            <View>
              <Text style={styles.headerSubtitle}>YOUR DAILY NUTRITION</Text>

              <Text style={styles.headerTitle}>Food Diary</Text>
            </View>

            <View style={styles.headerDateSelector}>
              <Pressable
                style={styles.headerDateArrow}
                onPress={() => changeSelectedDate(-1)}
              >
                <ChevronLeft size={19} color={PRIMARY} />
              </Pressable>

              <Pressable
                style={styles.headerDateDisplay}
                onPress={() => {
                  setCalendarMonth(selectedDate);
                  setCalendarVisible(!calendarVisible);
                }}
              >
                <CalendarDays size={20} color={PRIMARY} />

                <Text style={styles.headerDateText}>
                  {selectedDate.toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.headerDateArrow,
                  isToday && styles.disabledArrow,
                ]}
                onPress={() => changeSelectedDate(1)}
                disabled={isToday}
              >
                <ChevronRight
                  size={19}
                  color={isToday ? "#B9BED8" : PRIMARY}
                />
              </Pressable>
            </View>
          </View>

          {calendarVisible && (
            <View style={styles.calendarContainer}>
              <View style={styles.calendarHeader}>
                <Pressable
                  style={styles.monthArrow}
                  onPress={() => changeCalendarMonth(-1)}
                >
                  <ChevronLeft size={21} color={PRIMARY} />
                </Pressable>

                <Text style={styles.monthTitle}>{displayMonth}</Text>

                <Pressable
                  style={styles.monthArrow}
                  onPress={() => changeCalendarMonth(1)}
                  disabled={
                    calendarMonth.getFullYear() === new Date().getFullYear() &&
                    calendarMonth.getMonth() === new Date().getMonth()
                  }
                >
                  <ChevronRight
                    size={21}
                    color={
                      calendarMonth.getFullYear() ===
                        new Date().getFullYear() &&
                      calendarMonth.getMonth() === new Date().getMonth()
                        ? "#B9BED8"
                        : PRIMARY
                    }
                  />
                </Pressable>
              </View>

              <View style={styles.weekDaysRow}>
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                  (day) => (
                    <Text key={day} style={styles.weekDayText}>
                      {day}
                    </Text>
                  )
                )}
              </View>

              <View style={styles.calendarGrid}>
                {calendarDays.map((day, index) => {
                  if (day === null) {
                    return (
                      <View key={`empty-${index}`} style={styles.calendarDay} />
                    );
                  }

                  const date = new Date(
                    calendarMonth.getFullYear(),
                    calendarMonth.getMonth(),
                    day
                  );

                  const isSelected = getDateKey(date) === selectedDateKey;
                  const isFuture = getDateKey(date) > todayKey;
                  const isCurrentDay = getDateKey(date) === todayKey;

                  return (
                    <Pressable
                      key={day}
                      style={[
                        styles.calendarDay,
                        isSelected && styles.selectedCalendarDay,
                        isCurrentDay &&
                          !isSelected &&
                          styles.currentCalendarDay,
                      ]}
                      onPress={() => selectCalendarDate(day)}
                      disabled={isFuture}
                    >
                      <Text
                        style={[
                          styles.calendarDayText,
                          isSelected && styles.selectedCalendarDayText,
                          isFuture && styles.futureCalendarDayText,
                          isCurrentDay &&
                            !isSelected &&
                            styles.currentCalendarDayText,
                        ]}
                      >
                        {day}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Pressable
                style={styles.closeCalendarButton}
                onPress={() => setCalendarVisible(false)}
              >
                <Text style={styles.closeCalendarText}>Close Calendar</Text>
              </Pressable>
            </View>
          )}

          <View style={styles.summaryCard}>
            <View style={styles.summaryHeader}>
              <View style={styles.summaryTitleContainer}>
                <View style={styles.summaryIcon}>
                  <Flame size={19} color={PRIMARY} />
                </View>

                <Text style={styles.summaryTitle}>Nutrition Summary</Text>
              </View>
            </View>

            <Text style={styles.historyDescription}>
              Select a date above to view your nutrition history
            </Text>

            <View style={styles.calorieSummary}>
              <View style={styles.calorieIcon}>
                <Flame size={19} color="#E85E9B" />
              </View>

              <View style={styles.calorieDetails}>
                <Text style={styles.nutrientLabel}>Calories</Text>
                <Text style={styles.calorieSubtext}>Daily energy intake</Text>
              </View>

              <View style={styles.nutrientValues}>
                <View style={styles.valueColumn}>
                  <Text style={styles.valueHeading}>Consumed</Text>
                  <Text style={styles.consumedValue}>
                    {consumedCalories.toLocaleString()} kcal
                  </Text>
                </View>

                <View style={styles.valueColumn}>
                  <Text style={styles.valueHeading}>Goal</Text>
                  <Text style={styles.goalValue}>
                    {loadingGoals
                      ? "..."
                      : `${goals.dailyCalories.toLocaleString()} kcal`}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.summaryDivider} />

            {renderNutrientRow(
              "Protein",
              `${consumedProtein} g`,
              `${goals.protein} g`,
              "#FF8FB1"
            )}

            <View style={styles.rowDivider} />

            {renderNutrientRow(
              "Carbs",
              `${consumedCarbs} g`,
              `${goals.carbs} g`,
              "#5F7CEA"
            )}

            <View style={styles.rowDivider} />

            {renderNutrientRow(
              "Fat",
              `${consumedFat} g`,
              `${goals.fat} g`,
              "#FFAE8A"
            )}

            <View style={styles.rowDivider} />

            {renderNutrientRow(
              "Water Intake",
              formatWater(consumedWater),
              loadingGoals ? "..." : formatWater(goals.dailyWater),
              "#4B9CE2"
            )}
          </View>

          <View style={styles.mealSection}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>Today's Meals</Text>

                <Text style={styles.sectionSubtitle}>
                  Track your daily food intake
                </Text>
              </View>

              <View style={styles.mealCount}>
                <Utensils size={14} color={Colors.light.primary} />
                <Text style={styles.mealCountText}>4 Meals</Text>
              </View>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.mealScrollContent}
            >
              {meals.map((meal) => (
                <Pressable
                  key={meal.id}
                  ref={(r) => {
                    cardRefs.current[meal.id] = r;
                  }}
                  collapsable={false}
                  onPress={() => openMeal(meal)}
                  style={[styles.mealShadow, { shadowColor: meal.glow }]}
                >
                  <LinearGradient
                    colors={meal.gradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.mealCard}
                  >
                    <View pointerEvents="none" style={styles.highlightCircle} />

                    <View style={styles.mealContent}>
                      <View style={styles.mealTop}>
                        <Text style={styles.mealTitle}>{meal.title}</Text>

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
                              659 kcal
                            </Text>
                          </View>
                        )}
                      </View>

                      <View style={styles.mealBottom}>
                        {meal.isLogged ? (
                          <Text style={styles.mealCalories}>
                            {meal.calories?.toLocaleString()}
                            <Text style={styles.mealCaloriesUnit}> kcal</Text>
                          </Text>
                        ) : (
                          <View style={styles.addFoodButton}>
                            <Plus
                              size={30}
                              color={meal.buttonColor}
                              strokeWidth={2.8}
                            />
                          </View>
                        )}
                      </View>
                    </View>
                  </LinearGradient>

                  {meal.image ? (
                    <Image
                      source={meal.image}
                      style={styles.mealImage}
                      resizeMode="contain"
                      pointerEvents="none"
                    />
                  ) : null}
                </Pressable>
              ))}
            </ScrollView>
          </View>

          <View style={styles.tipsSection}>
            <View style={styles.tipsHeader}>
              <View>
                <Text style={styles.tipsTitle}>Nutrition Tips</Text>
                <Text style={styles.tipsSubtitle}>
                  Small tips for a healthier lifestyle
                </Text>
              </View>
            </View>

            <ScrollView
              ref={tipsScrollRef}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              scrollEventThrottle={16}
              onMomentumScrollEnd={handleTipSwipe}
              decelerationRate="fast"
              contentContainerStyle={styles.tipsScrollContent}
            >
              {nutritionTips.map((tip, index) => (
                <View key={index} style={styles.tipItemWrapper}>
                  <View style={styles.tipCard}>
                    <Text style={styles.tipNumber}>TIP 0{index + 1} / 04</Text>

                    <Text style={styles.tipCardTitle}>{tip.title}</Text>

                    <Text style={styles.tipDescription}>{tip.description}</Text>

                    <View style={styles.tipDivider} />

                    <Text style={styles.tipExamples}>{tip.examples}</Text>
                  </View>

                  <Image
                    source={tip.image}
                    style={styles.tipImage}
                    resizeMode="contain"
                    pointerEvents="none"
                  />
                </View>
              ))}
            </ScrollView>

            <View style={styles.tipPagination}>
              {nutritionTips.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.tipDot,
                    tipIndex === index && styles.activeTipDot,
                  ]}
                />
              ))}
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>

      {transition && (
        <MealTransitionOverlay
          transition={transition}
          progress={progress}
          size={rootSize}
          date={selectedDateKey}
          onBack={closeMeal}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },

  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 120,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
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

  headerDateSelector: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    backgroundColor: Colors.light.surface,
    borderRadius: 15,
    paddingHorizontal: 4,
    paddingVertical: 5,
  },

  headerDateArrow: {
    width: 27,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
  },

  disabledArrow: {
    opacity: 0.45,
  },

  headerDateDisplay: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 5,
  },

  headerDateText: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 14,
    color: Colors.light.text,
  },

  calendarContainer: {
    marginBottom: 18,
    padding: 14,
    backgroundColor: Colors.light.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E7E8FA",
  },

  calendarHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },

  monthArrow: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: "#ECEEFF",
    alignItems: "center",
    justifyContent: "center",
  },

  monthTitle: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 16,
    color: Colors.light.text,
  },

  weekDaysRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 9,
  },

  weekDayText: {
    width: "14.28%",
    textAlign: "center",
    fontFamily: "Outfit_500Medium",
    fontSize: 11,
    color: Colors.light.textSecondary,
  },

  calendarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },

  calendarDay: {
    width: "14.28%",
    height: 39,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
  },

  selectedCalendarDay: {
    backgroundColor: Colors.light.primary,
  },

  currentCalendarDay: {
    borderWidth: 1,
    borderColor: Colors.light.primary,
  },

  calendarDayText: {
    fontFamily: "Outfit_500Medium",
    fontSize: 13,
    color: Colors.light.text,
  },

  selectedCalendarDayText: {
    color: "#FFFFFF",
    fontFamily: "Outfit_700Bold",
  },

  currentCalendarDayText: {
    color: Colors.light.primary,
    fontFamily: "Outfit_700Bold",
  },

  futureCalendarDayText: {
    color: "#C7C9D5",
  },

  closeCalendarButton: {
    alignSelf: "center",
    paddingHorizontal: 16,
    paddingVertical: 9,
    marginTop: 10,
  },

  closeCalendarText: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 13,
    color: Colors.light.primary,
  },

  summaryCard: {
    backgroundColor: Colors.light.surface,
    borderRadius: 10,
    borderTopRightRadius: 90,
    padding: 18,
    marginBottom: 24,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },

  summaryHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 7,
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

  historyDescription: {
    ...Typography.caption,
    color: Colors.light.textSecondary,
    lineHeight: 18,
    marginBottom: 14,
  },

  calorieSummary: {
    flexDirection: "row",
    alignItems: "center",
  },

  calorieIcon: {
    width: 37,
    height: 37,
    borderRadius: 12,
    backgroundColor: "#FFF0F5",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 9,
  },

  calorieDetails: {
    flex: 1,
  },

  nutrientLabel: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 15,
    color: Colors.light.text,
  },

  calorieSubtext: {
    fontFamily: "Outfit_400Regular",
    fontSize: 11,
    color: Colors.light.textSecondary,
    marginTop: 2,
  },

  nutrientValues: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  valueColumn: {
    alignItems: "flex-end",
    minWidth: 67,
  },

  valueHeading: {
    fontFamily: "Outfit_500Medium",
    fontSize: 11,
    color: Colors.light.textSecondary,
    marginBottom: 4,
  },

  consumedValue: {
    fontFamily: "Outfit_700Bold",
    fontSize: 15,
    color: CONSUMED_COLOR,
  },

  goalValue: {
    fontFamily: "Outfit_700Bold",
    fontSize: 15,
    color: GOAL_COLOR,
  },

  summaryDivider: {
    height: 1,
    backgroundColor: Colors.light.border,
    marginVertical: 13,
  },

  rowDivider: {
    height: 1,
    backgroundColor: "#F0F0F5",
    marginVertical: 11,
  },

  nutrientRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  nutrientNameContainer: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  nutrientDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    marginRight: 9,
  },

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
    marginTop: 5,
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

  tipsSection: {
    marginTop: 5,
    marginBottom: 20,
  },

  tipsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },

  tipsTitle: {
    ...Typography.title,
    fontSize: 21,
    color: Colors.light.text,
  },

  tipsSubtitle: {
    ...Typography.caption,
    color: Colors.light.textSecondary,
    marginTop: 3,
  },

  tipsScrollContent: {
    paddingTop: 25,
    paddingRight: 0,
  },

  tipItemWrapper: {
    width: TIP_CARD_WIDTH,
    position: "relative",
    overflow: "visible",
    paddingRight: 0,
  },

  tipCard: {
    width: TIP_CARD_WIDTH,
    minHeight: 205,
    padding: 19,
    paddingTop: 17,
    borderRadius: 10,
    borderTopRightRadius: 50,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E7E8F0",
    justifyContent: "center",
  },

  tipImage: {
    position: "absolute",
    top: -40,
    right: 20,
    width: 125,
    height: 125,
    zIndex: 10,
    elevation: 12,
  },

  tipNumber: {
    fontFamily: "Outfit_700Bold",
    fontSize: 11,
    color: "#4A55D6",
    letterSpacing: 1,
    marginBottom: 17,
  },

  tipCardTitle: {
    fontFamily: "Outfit_700Bold",
    fontSize: 21,
    color: "#252B62",
    marginBottom: 7,
    width: "75%",
  },

  tipDescription: {
    fontFamily: "Outfit_400Regular",
    fontSize: 13,
    lineHeight: 20,
    color: "#526B89",
  },

  tipDivider: {
    height: 1,
    backgroundColor: "#E7E8F0",
    marginVertical: 12,
  },

  tipExamples: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 12,
    color: "#4A55D6",
  },

  tipPagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 13,
    gap: 6,
  },

  tipDot: {
    width: 7,
    height: 7,
    borderRadius: 5,
    backgroundColor: "#CDD1E8",
  },

  activeTipDot: {
    width: 22,
    backgroundColor: "#4A55D6",
  },
});