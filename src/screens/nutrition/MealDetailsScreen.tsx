import React, { useEffect, useRef, useState } from "react";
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
  Easing,
  Modal,
  PanResponder,
  TextInput,
  Keyboard,
  Dimensions,
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
} from "react-native";

import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { Plus, Zap, ArrowLeft, ChevronsUpDown } from "lucide-react-native";
import AddFoodScreen from "./AddFoodScreen";

type AnimatedNumber = Animated.Value | Animated.AnimatedInterpolation<number>;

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
  kcal: number | null;
  quantity?: string;
  unit?: string;
};

// ---------- Constants ----------

export const HERO_BODY = 200;
export const HERO_RADIUS = 80;

const TEXT_DARK = "#20233A";
const BLUE = "#5F7CEA";
const RED = "#E45C69";
const FOOD_DESCRIPTION = "Freshly prepared food, ready to enjoy.";
const SHEET_NOTE =
  "Nutrition values are shown for the serving size you choose. Change the quantity or unit, then tap Update to save it to your meal.";

const IS_IOS = Platform.OS === "ios";
const SCREEN_HEIGHT = Dimensions.get("window").height;
const SHEET_SCROLL_MAX = SCREEN_HEIGHT * 0.78;
const SHEET_OPEN_DURATION = 650; // bottom sheet slide in
const SHEET_CLOSE_DURATION = 450; // bottom sheet slide out
const SHEET_RADIUS = 90; // top-right corner of the sheet
const HANDLE_AREA = 34; // space above the sheet for the drag handle

const servingUnits = [
  "Gram (g)",
  "Pieces",
  "Tablespoon (tbsp)",
  "Teaspoon (tsp)",
  "Milliliter (ml)",
];

// ---------- Data ----------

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

const initialFoodItems: FoodItem[] = [
  { name: "Salmon", detail: "Toasted · 100 g", kcal: 208, quantity: "100", unit: "Gram (g)" },
  { name: "Mixed veggies", detail: "Stir-fried · 1 serving", kcal: 167, quantity: "1", unit: "Pieces" },
  { name: "Avocado", detail: "Fresh · 136 grams", kcal: 227, quantity: "136", unit: "Gram (g)" },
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

// Quantity / unit shown in the sheet (falls back to the first number in `detail`)
const getServing = (food: FoodItem) => ({
  quantity: food.quantity ?? food.detail.match(/\d+(\.\d+)?/)?.[0] ?? "1",
  unit: food.unit ?? "Gram (g)",
});

// ---------- Hero ----------

function Hero({
  image,
  opacity,
}: {
  image?: ImageSourcePropType;
  opacity?: AnimatedNumber;
}) {
  const insets = useSafeAreaInsets();
  const heroHeight = insets.top + HERO_BODY + HERO_RADIUS;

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
          <Image source={image} style={styles.heroImage} resizeMode="cover" />
        </Animated.View>
      ) : null}
    </View>
  );
}

// ---------- Food details bottom sheet ----------

/**
 * Slides in slowly from the bottom. The drag handle sits above the sheet, on
 * the blurred background. The sheet stays anchored: when the keyboard opens
 * only its content scrolls, so the quantity field stays above the keyboard.
 */
function FoodDetailsSheet({
  food,
  onClose,
  onDelete,
  onUpdate,
}: {
  food: FoodItem;
  onClose: () => void;
  onDelete: () => void;
  onUpdate: (quantity: string, unit: string) => void;
}) {
  const insets = useSafeAreaInsets();
  const translateY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;

  const initial = getServing(food);
  const [quantity, setQuantity] = useState(initial.quantity);
  const [unit, setUnit] = useState(initial.unit);
  const [showUnits, setShowUnits] = useState(false);

  // keyboard / scroll bookkeeping
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [scrollHeight, setScrollHeight] = useState<number | null>(null);
  const keyboardHeightRef = useRef(0);
  const scrollY = useRef(0);
  const viewportHeight = useRef(0);
  const servingLayout = useRef({ y: 0, height: 0 });

  const sheetBottomPadding = Math.max(insets.bottom, 20) + 12;
  const keyboardVisible = keyboardHeight > 0;
  const quantityValid = Number(quantity) > 0;

  const kcalText = food.kcal === null ? "--" : `${food.kcal}`;

  // Backdrop fades in / out together with the sheet
  const backdropOpacity = translateY.interpolate({
    inputRange: [0, SCREEN_HEIGHT * 0.6],
    outputRange: [1, 0],
    extrapolate: "clamp",
  });

  // Slide in
  useEffect(() => {
    Animated.timing(translateY, {
      toValue: 0,
      duration: SHEET_OPEN_DURATION,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [translateY]);

  // Slide out, then run `after`
  const closeSheet = (after: () => void) => {
    Keyboard.dismiss();

    Animated.timing(translateY, {
      toValue: SCREEN_HEIGHT,
      duration: SHEET_CLOSE_DURATION,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) after();
    });
  };

  // Scroll just enough so the serving row is above the keyboard
  const ensureServingVisible = () => {
    if (!scrollRef.current) return;

    const covered = IS_IOS
      ? Math.max(keyboardHeightRef.current - sheetBottomPadding, 0)
      : 0;
    const visibleHeight = viewportHeight.current - covered;

    const { y, height } = servingLayout.current;
    const top = y - 12;
    const bottom = y + height + 16;

    if (bottom > scrollY.current + visibleHeight) {
      scrollRef.current.scrollTo({ y: bottom - visibleHeight, animated: true });
    } else if (top < scrollY.current) {
      scrollRef.current.scrollTo({ y: Math.max(top, 0), animated: true });
    }
  };

  useEffect(() => {
    const showEvent = IS_IOS ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent = IS_IOS ? "keyboardWillHide" : "keyboardDidHide";

    const showSub = Keyboard.addListener(showEvent, (event) => {
      keyboardHeightRef.current = event.endCoordinates.height;
      setKeyboardHeight(event.endCoordinates.height);
      setTimeout(ensureServingVisible, 120);
    });

    const hideSub = Keyboard.addListener(hideEvent, () => {
      keyboardHeightRef.current = 0;
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Drag the handle down to close
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gesture) => gesture.dy > 4,

      onPanResponderMove: (_, gesture) => {
        if (gesture.dy > 0) translateY.setValue(gesture.dy);
      },

      onPanResponderRelease: (_, gesture) => {
        if (gesture.dy > 110 || gesture.vy > 1.1) {
          closeSheet(onClose);
        } else {
          Animated.spring(translateY, {
            toValue: 0,
            damping: 22,
            stiffness: 180,
            mass: 0.8,
            useNativeDriver: true,
          }).start();
        }
      },

      onPanResponderTerminate: () => {
        Animated.spring(translateY, {
          toValue: 0,
          useNativeDriver: true,
        }).start();
      },
    })
  ).current;

  const handleServingLayout = (event: LayoutChangeEvent) => {
    const { y, height } = event.nativeEvent.layout;
    servingLayout.current = { y, height };
  };

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrollY.current = event.nativeEvent.contentOffset.y;
  };

  const handleToggleUnits = () => {
    Keyboard.dismiss();
    setShowUnits((previous) => !previous);
  };

  return (
    <Modal
      transparent
      visible
      animationType="none"
      statusBarTranslucent
      onRequestClose={() => closeSheet(onClose)}
    >
      <View style={styles.modalContainer}>
        {/* Blurred, dimmed background */}
        <Animated.View
          style={[styles.backdrop, { opacity: backdropOpacity }]}
        >
          <Pressable
            style={styles.backdrop}
            onPress={() => closeSheet(onClose)}
          >
            <BlurView intensity={45} tint="dark" style={styles.backdrop} />
            <View style={styles.darkOverlay} />
          </Pressable>
        </Animated.View>

        <Animated.View
          style={[styles.sheetWrapper, { transform: [{ translateY }] }]}
        >
          {/* Drag handle: outside the sheet, on the blurred background */}
          <View style={styles.handleArea} {...panResponder.panHandlers}>
            <View style={styles.sheetHandle} />
          </View>

          <View
            style={[styles.detailsSheet, { paddingBottom: sheetBottomPadding }]}
          >
            <ScrollView
              ref={scrollRef}
              style={
                scrollHeight !== null ? { height: scrollHeight } : undefined
              }
              contentContainerStyle={[
                styles.sheetContent,
                // room to scroll the content above the keyboard (iOS)
                IS_IOS && keyboardVisible
                  ? { paddingBottom: keyboardHeight }
                  : undefined,
              ]}
              onLayout={(event) => {
                viewportHeight.current = event.nativeEvent.layout.height;
              }}
              onContentSizeChange={(_, height) => {
                // lock the sheet height once, while the keyboard is closed
                if (scrollHeight === null && keyboardHeightRef.current === 0) {
                  setScrollHeight(Math.min(height, SHEET_SCROLL_MAX));
                }
              }}
              onScroll={handleScroll}
              scrollEventThrottle={16}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              showsVerticalScrollIndicator={false}
            >
              {/* Title */}
              <Text style={styles.sheetTitle}>{food.name}</Text>
              <Text style={styles.sheetSubtitle}>{FOOD_DESCRIPTION}</Text>

              {/* Serving: quantity + unit */}
              <View style={styles.servingRow} onLayout={handleServingLayout}>
                <TextInput
                  value={quantity}
                  onChangeText={setQuantity}
                  onFocus={() => {
                    setShowUnits(false);
                    if (keyboardHeightRef.current > 0) {
                      setTimeout(ensureServingVisible, 50);
                    }
                  }}
                  keyboardType="decimal-pad"
                  selectTextOnFocus
                  maxLength={6}
                  style={styles.quantityInput}
                />

                <Pressable
                  style={styles.unitButton}
                  onPress={handleToggleUnits}
                >
                  <Text style={styles.unitButtonText}>{unit}</Text>
                  <ChevronsUpDown
                    size={18}
                    color={TEXT_DARK}
                    strokeWidth={2.4}
                  />
                </Pressable>
              </View>

              {showUnits && (
                <View style={styles.unitDropdown}>
                  {servingUnits.map((option) => (
                    <Pressable
                      key={option}
                      style={styles.unitOption}
                      onPress={() => {
                        setUnit(option);
                        setShowUnits(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.unitOptionText,
                          unit === option && styles.selectedUnitText,
                        ]}
                      >
                        {option}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}

              {/* Nutrition row */}
              <View style={styles.macroRow}>
                <View style={[styles.macroItem, styles.macroItemWide]}>
                  <Text style={styles.macroLabel}>Calories</Text>
                  <Text style={styles.macroValue}>{kcalText} kcal</Text>
                </View>

                {[
                  { label: "Carbs", value: "--" },
                  { label: "Protein", value: "--" },
                  { label: "Fat", value: "--" },
                ].map((item) => (
                  <View key={item.label} style={styles.macroItem}>
                    <Text style={styles.macroLabel}>{item.label}</Text>
                    <Text style={styles.macroValue}>{item.value}</Text>
                  </View>
                ))}
              </View>

              {/* Note */}
              <View style={styles.noteBox}>
                <Text style={styles.noteText}>{SHEET_NOTE}</Text>
              </View>

              {/* Actions */}
              <View style={styles.actionRow}>
                <Pressable
                  onPress={() => closeSheet(onDelete)}
                  style={styles.deleteButton}
                >
                  <Text style={styles.deleteButtonText}>Delete</Text>
                </Pressable>

                <Pressable
                  onPress={() => closeSheet(() => onUpdate(quantity, unit))}
                  disabled={!quantityValid}
                  style={[
                    styles.updateShadow,
                    !quantityValid && styles.disabledButton,
                  ]}
                >
                  <LinearGradient
                    colors={["#4A55D6", "#7B97F2"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.updateButton}
                  >
                    <Text style={styles.updateText}>Update</Text>
                  </LinearGradient>
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

// ---------- Screen ----------

export default function MealDetailsScreen({
  mealId,
  date,
  onBack,
  panelTranslateY,
  heroOpacity,
}: Props) {
  const meal = meals[mealId] ?? meals.breakfast;
  const insets = useSafeAreaInsets();

  const [foodItems, setFoodItems] = useState<FoodItem[]>(initialFoodItems);
  const [showAddFoodScreen, setShowAddFoodScreen] = useState(false);
  const [selectedFoodIndex, setSelectedFoodIndex] = useState<number | null>(null);

  const totalKcal = foodItems.reduce((sum, item) => sum + (item.kcal ?? 0), 0);

  const formattedDate = new Date(`${date}T12:00:00`).toLocaleDateString(
    "en-US",
    { day: "numeric", month: "long", year: "numeric" }
  );

  const selectedFood =
    selectedFoodIndex !== null ? foodItems[selectedFoodIndex] : null;

  const handleDeleteFood = () => {
    if (selectedFoodIndex === null) return;

    setFoodItems((previous) =>
      previous.filter((_, index) => index !== selectedFoodIndex)
    );
    setSelectedFoodIndex(null);
  };

  // Updates the serving of the selected food. If only the quantity changed
  // (same unit) the calories are scaled; otherwise they are cleared until the
  // AI nutrition API is connected.
  const handleUpdateFood = (quantity: string, unit: string) => {
    if (selectedFoodIndex === null) return;

    setFoodItems((previous) =>
      previous.map((item, index) => {
        if (index !== selectedFoodIndex) return item;

        const old = getServing(item);
        if (old.quantity === quantity && old.unit === unit) return item;

        const oldQuantity = Number(old.quantity);
        const kcal =
          item.kcal !== null && old.unit === unit && oldQuantity > 0
            ? Math.round((item.kcal * Number(quantity)) / oldQuantity)
            : null;

        const prefix = item.detail.includes(" · ")
          ? `${item.detail.split(" · ")[0]} · `
          : "";

        return {
          ...item,
          quantity,
          unit,
          detail: `${prefix}${quantity} ${unit}`,
          kcal,
        };
      })
    );

    setSelectedFoodIndex(null);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <Pressable
        style={[styles.backButton, { top: insets.top + 12 }]}
        onPress={onBack}
        hitSlop={10}
      >
        <ArrowLeft size={30} color="#FFFFFF" strokeWidth={3} />
      </Pressable>

      <ScrollView
        showsVerticalScrollIndicator={false}
        bounces={false}
        scrollEnabled={!showAddFoodScreen}
      >
        <Hero image={meal.image} opacity={heroOpacity} />

        <Animated.View
          style={[
            styles.content,
            panelTranslateY
              ? { transform: [{ translateY: panelTranslateY }] }
              : undefined,
          ]}
        >
          <View style={styles.mealHeading}>
            <View>
              <Text style={styles.mealTitle}>{meal.title}</Text>
              <Text style={styles.dateText}>Today, {formattedDate}</Text>
            </View>

            <View style={styles.totalCalories}>
              <Zap size={14} color={TEXT_DARK} fill={TEXT_DARK} />
              <Text style={styles.totalCaloriesValue}>{totalKcal}</Text>
              <Text style={styles.totalCaloriesUnit}>kcal</Text>
            </View>
          </View>

          <View style={styles.foodList}>
            {foodItems.map((item, index) => (
              <Pressable
                key={`${item.name}-${index}`}
                style={styles.foodRow}
                onPress={() => setSelectedFoodIndex(index)}
              >
                <View style={styles.foodInfo}>
                  <Text style={styles.foodName}>{item.name}</Text>
                  <Text style={styles.foodDetail}>{item.detail}</Text>
                </View>

                <View style={styles.foodRight}>
                  <Text style={styles.foodKcal}>
                    {item.kcal === null ? "— kcal" : `${item.kcal} kcal`}
                  </Text>
                  <Text style={styles.foodArrow}>›</Text>
                </View>
              </Pressable>
            ))}
          </View>

          <Pressable
            onPress={() => setShowAddFoodScreen(true)}
            style={styles.addFoodShadow}
          >
            <LinearGradient
              colors={["#4A55D6", "#7B97F2"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.addFoodButton}
            >
              <Plus size={19} color="#FFFFFF" strokeWidth={2.5} />
              <Text style={styles.addFoodText}>Add more food</Text>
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

      {showAddFoodScreen && (
        <AddFoodScreen
          mealTitle={meal.title}
          onBack={() => setShowAddFoodScreen(false)}
          onAddFood={(food) => {
            setFoodItems((previous) => [...previous, { ...food }]);
            setShowAddFoodScreen(false);
          }}
        />
      )}

      {selectedFood && (
        <FoodDetailsSheet
          key={selectedFoodIndex}
          food={selectedFood}
          onClose={() => setSelectedFoodIndex(null)}
          onDelete={handleDeleteFood}
          onUpdate={handleUpdateFood}
        />
      )}
    </View>
  );
}

// ---------- Styles ----------

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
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

  // Hero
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

  // White content sheet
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

  // Food list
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

  foodRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  foodKcal: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 16,
    color: BLUE,
  },

  foodArrow: {
    fontSize: 25,
    color: "#A6AABC",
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

  // Nutrition facts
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

  // Food details sheet: modal + backdrop
  modalContainer: {
    flex: 1,
    justifyContent: "flex-end",
  },

  backdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },

  darkOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(15, 18, 40, 0.30)",
  },

  // Food details sheet: wrapper holds the handle (top) and the panel
  sheetWrapper: {
    paddingTop: HANDLE_AREA,
  },

  handleArea: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: HANDLE_AREA,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 5,
  },

  sheetHandle: {
    width: 60,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#FFFFFF",
  },

  // Only the top-right corner is rounded
  detailsSheet: {
    backgroundColor: "#FFFFFF",
    borderTopRightRadius: SHEET_RADIUS,
    overflow: "hidden",
  },

  sheetContent: {
    paddingHorizontal: 32,
    paddingTop: 34,
    paddingBottom: 4,
  },

  sheetTitle: {
    fontFamily: "Outfit_700Bold",
    fontSize: 28,
    color: TEXT_DARK,
  },

  sheetSubtitle: {
    fontFamily: "Outfit_400Regular",
    fontSize: 13,
    color: "#8A8FA5",
    marginTop: 3,
    marginBottom: 20,
  },

  // Food details sheet: serving row
  servingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 18,
  },

  quantityInput: {
    width: 92,
    height: 50,
    borderWidth: 1,
    borderColor: "#E4E6F0",
    backgroundColor: "#FFFFFF",
    borderRadius: 25,
    textAlign: "center",
    fontFamily: "Outfit_600SemiBold",
    fontSize: 17,
    color: TEXT_DARK,
  },

  unitButton: {
    flex: 1,
    height: 50,
    borderWidth: 1,
    borderColor: "#E4E6F0",
    backgroundColor: "#FFFFFF",
    borderRadius: 25,
    paddingLeft: 18,
    paddingRight: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  unitButtonText: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 16,
    color: TEXT_DARK,
  },

  unitDropdown: {
    borderWidth: 1,
    borderColor: "#E4E6F0",
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    marginTop: -6,
    marginBottom: 18,
    overflow: "hidden",
  },

  unitOption: {
    paddingVertical: 13,
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F5",
  },

  unitOptionText: {
    fontFamily: "Outfit_500Medium",
    fontSize: 15,
    color: TEXT_DARK,
  },

  selectedUnitText: {
    fontFamily: "Outfit_700Bold",
    color: BLUE,
  },

  // Food details sheet: nutrition row
  macroRow: {
    flexDirection: "row",
    paddingVertical: 14,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#ECEEF5",
    marginBottom: 16,
  },

  macroItem: {
    flex: 1,
  },

  macroItemWide: {
    flex: 1.5,
  },

  macroLabel: {
    fontFamily: "Outfit_400Regular",
    fontSize: 13,
    color: "#8A8FA5",
  },

  macroValue: {
    fontFamily: "Outfit_700Bold",
    fontSize: 20,
    color: TEXT_DARK,
    marginTop: 3,
  },

  // Food details sheet: note
  noteBox: {
    backgroundColor: "#E8EDFF",
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 22,
  },

  noteText: {
    fontFamily: "Outfit_400Regular",
    fontSize: 13,
    lineHeight: 19,
    color: "#5A6286",
  },

  // Food details sheet: buttons
  actionRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 4,
  },

  deleteButton: {
    flex: 1,
    height: 54,
    borderRadius: 27,
    borderWidth: 1.5,
    borderColor: RED,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  deleteButtonText: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 16,
    color: RED,
  },

  updateShadow: {
    flex: 1,
    borderRadius: 27,
    elevation: 5,
    shadowColor: "#4A55D6",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 9,
  },

  updateButton: {
    height: 54,
    borderRadius: 27,
    alignItems: "center",
    justifyContent: "center",
  },

  updateText: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 16,
    color: "#FFFFFF",
  },

  disabledButton: {
    opacity: 0.45,
  },
});