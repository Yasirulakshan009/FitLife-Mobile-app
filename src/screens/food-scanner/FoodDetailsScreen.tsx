import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  Pressable,
  StyleSheet,
  StatusBar,
  Alert,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  ArrowLeft,
  Camera,
  Check,
  Droplet,
  Drumstick,
  Flame,
  ScanLine,
  Wheat,
} from "lucide-react-native";

type MealType = {
  id: string;
  title: string;
  gradient: readonly [string, string];
};

const PRIMARY = "#4A55D6";
const BACKGROUND = "#E6E8F2";
const TEXT_DARK = "#20233A";
const TEXT_MUTED = "#8A8FA5";

const mealTypes: MealType[] = [
  {
    id: "breakfast",
    title: "Breakfast",
    gradient: ["#FF7E8B", "#FF9F85"],
  },
  {
    id: "lunch",
    title: "Lunch",
    gradient: ["#4A55D6", "#7B97F2"],
  },
  {
    id: "snacks",
    title: "Snacks",
    gradient: ["#FF8FB1", "#F5447C"],
  },
  {
    id: "dinner",
    title: "Dinner",
    gradient: ["#6A62D6", "#3D3A9E"],
  },
];

const detectedFoods = [
  { name: "Rice", amount: "150 g" },
  { name: "Fish Curry", amount: "100 g" },
  { name: "Dhal Curry", amount: "80 g" },
  { name: "Green Beans", amount: "60 g" },
];

const macros = [
  {
    label: "PROTEIN",
    Icon: Drumstick,
    color: "#E94F87",
    background: "#FFE9F0",
  },
  {
    label: "CARBS",
    Icon: Wheat,
    color: "#E99A49",
    background: "#FFF1DF",
  },
  {
    label: "FAT",
    Icon: Droplet,
    color: "#2FA37A",
    background: "#E2F6EE",
  },
];

export default function FoodDetailsScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const insets = useSafeAreaInsets();

  const { photoUri } = route.params ?? {};

  const [selectedMeal, setSelectedMeal] = useState("lunch");

  const handleSaveMeal = () => {
    Alert.alert(
      "Analysis Not Available",
      "Food recognition and nutrition analysis will be connected in the next step."
    );
  };

  const handleChooseAnotherPhoto = () => {
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        bounces={false}
        contentContainerStyle={{
          paddingBottom: insets.bottom + 25,
        }}
      >
        <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
          <Pressable
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <ArrowLeft size={22} color={TEXT_DARK} strokeWidth={2.5} />
          </Pressable>

          <View style={styles.headerTitle}>
            <ScanLine size={15} color={PRIMARY} />
            <Text style={styles.headerText}>FOOD SCAN</Text>
          </View>

          <View style={styles.headerSpace} />
        </View>

        <View style={styles.mainCard}>
          <View style={styles.photoWrapper}>
            <View style={styles.photoFrame}>
              {photoUri ? (
                <Image
                  source={{ uri: photoUri }}
                  style={styles.photo}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.photoPlaceholder}>
                  <Camera size={30} color={PRIMARY} />
                </View>
              )}
            </View>

            <View style={styles.photoBadge}>
              <ScanLine size={12} color="#FFFFFF" />
            </View>
          </View>

          <View style={styles.cardContent}>
            <View style={styles.foodHeader}>
              <Text style={styles.sectionTitle}>Detected Foods</Text>

              <View style={styles.countBadge}>
                <Text style={styles.countText}>
                  {detectedFoods.length} items
                </Text>
              </View>
            </View>

            <View style={styles.foodContainer}>
              {detectedFoods.map((food, index) => (
                <View key={food.name} style={styles.foodItem}>
                  <Text style={styles.foodName}>{food.name}</Text>

                  <Text style={styles.foodAmount}>{food.amount}</Text>

                  {index !== detectedFoods.length - 1 && (
                    <View style={styles.foodDivider} />
                  )}
                </View>
              ))}
            </View>

            <View>
              <View style={styles.calorieBlock}>
                <View style={styles.calorieRow}>
                  <Flame size={26} color={PRIMARY} fill={PRIMARY} />
                  <Text style={styles.calorieValue}>--</Text>
                </View>

                <Text style={styles.calorieLabel}>Calories</Text>
              </View>

              <View style={styles.macroRow}>
                {macros.map(({ label, Icon, color, background }) => (
                  <View key={label} style={styles.macroItem}>
                    <View
                      style={[
                        styles.macroIcon,
                        { backgroundColor: background },
                      ]}
                    >
                      <Icon size={18} color={color} strokeWidth={2.3} />
                    </View>

                    <Text style={styles.macroValue}>--</Text>

                    <Text style={styles.macroLabel}>{label}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        </View>

        <View style={styles.categorySection}>
          <View style={styles.categoryHeader}>
            <Text style={styles.sectionTitle}>Meal Category</Text>

            <Text style={styles.hintText}>Choose one</Text>
          </View>

          <View style={styles.mealGrid}>
            {mealTypes.map(({ id, title, gradient }) => {
              const isSelected = selectedMeal === id;

              return (
                <Pressable
                  key={id}
                  onPress={() => setSelectedMeal(id)}
                  style={({ pressed }) => [
                    styles.mealItem,
                    pressed && styles.pressed,
                  ]}
                >
                  <LinearGradient
                    colors={gradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.mealCard}
                  >
                    <Text style={styles.mealText}>{title}</Text>

                    {isSelected && (
                      <View style={styles.checkCircle}>
                        <Check size={13} color={PRIMARY} strokeWidth={3} />
                      </View>
                    )}
                  </LinearGradient>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.buttonSection}>
          <Pressable
            onPress={handleSaveMeal}
            style={({ pressed }) => [
              styles.glassButton,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.buttonIcon}>
              <Check size={17} color={PRIMARY} strokeWidth={3} />
            </View>

            <Text style={styles.glassButtonText}>Save Meal</Text>
          </Pressable>

          <Pressable
            onPress={handleChooseAnotherPhoto}
            style={({ pressed }) => [
              styles.glassButton,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.buttonIcon}>
              <Camera size={17} color={PRIMARY} strokeWidth={2.3} />
            </View>

            <Text style={styles.glassButtonText}>Choose Another Photo</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BACKGROUND,
  },

  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.985 }],
  },

  header: {
    paddingHorizontal: 22,
    paddingBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.75)",
    borderWidth: 1,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  headerTitle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  headerText: {
    fontSize: 11,
    letterSpacing: 1.2,
    fontFamily: "Outfit_700Bold",
    color: PRIMARY,
  },

  headerSpace: {
    width: 42,
  },

  mainCard: {
    marginHorizontal: 17,
    marginTop: 68,
    backgroundColor: "#FFFFFF",
    borderRadius: 27,
    paddingBottom: 22,
    shadowColor: "#66709A",
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 5,
  },

  photoWrapper: {
    position: "absolute",
    alignSelf: "center",
    top: -70,
    zIndex: 5,
  },

  photoFrame: {
    width: 140,
    height: 140,
    borderRadius: 25,
    padding: 5,
    backgroundColor: "#FFFFFF",
    shadowColor: "#30375B",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.17,
    shadowRadius: 9,
    elevation: 7,
  },

  photo: {
    width: "100%",
    height: "100%",
    borderRadius: 21,
  },

  photoPlaceholder: {
    flex: 1,
    borderRadius: 21,
    backgroundColor: "#EEF0FF",
    alignItems: "center",
    justifyContent: "center",
  },

  photoBadge: {
    position: "absolute",
    right: -5,
    bottom: -4,
    width: 29,
    height: 29,
    borderRadius: 15,
    backgroundColor: PRIMARY,
    borderWidth: 3,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  cardContent: {
    paddingHorizontal: 19,
    paddingTop: 77,
  },

  sectionTitle: {
    fontSize: 18,
    fontFamily: "Outfit_700Bold",
    color: TEXT_DARK,
  },

  foodHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },

  countBadge: {
    backgroundColor: "#EEF0FF",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },

  countText: {
    fontSize: 10,
    fontFamily: "Outfit_700Bold",
    color: PRIMARY,
  },

  foodContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    backgroundColor: "#F7F8FD",
    borderRadius: 15,
    paddingHorizontal: 12,
    paddingVertical: 11,
    marginBottom: 22,
  },

  foodItem: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 8,
    marginVertical: 4,
  },

  foodName: {
    fontSize: 13,
    fontFamily: "Outfit_600SemiBold",
    color: TEXT_DARK,
  },

  foodAmount: {
    fontSize: 11,
    fontFamily: "Outfit_500Medium",
    color: PRIMARY,
    marginLeft: 4,
  },

  foodDivider: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#B7BCD4",
    marginLeft: 8,
  },

  calorieBlock: {
    alignItems: "center",
    paddingBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#EEF0F6",
  },

  calorieRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  calorieValue: {
    fontSize: 42,
    lineHeight: 50,
    fontFamily: "Outfit_700Bold",
    color: TEXT_DARK,
  },

  calorieLabel: {
    fontSize: 13,
    fontFamily: "Outfit_500Medium",
    color: TEXT_MUTED,
    marginTop: 1,
  },

  macroRow: {
    flexDirection: "row",
    marginTop: 18,
  },

  macroItem: {
    flex: 1,
    alignItems: "center",
  },

  macroIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },

  macroValue: {
    fontSize: 20,
    fontFamily: "Outfit_700Bold",
    color: TEXT_DARK,
  },

  macroLabel: {
    fontSize: 10,
    letterSpacing: 0.8,
    fontFamily: "Outfit_500Medium",
    color: TEXT_MUTED,
    marginTop: 1,
  },

  categorySection: {
    marginHorizontal: 19,
    marginTop: 22,
  },

  categoryHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 11,
  },

  hintText: {
    fontSize: 11,
    fontFamily: "Outfit_500Medium",
    color: TEXT_MUTED,
  },

  mealGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 10,
  },

  mealItem: {
    width: "48.5%",
  },

  mealCard: {
    height: 47,
    borderRadius: 13,
    paddingHorizontal: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  mealText: {
    fontSize: 13,
    fontFamily: "Outfit_600SemiBold",
    color: "#FFFFFF",
  },

  checkCircle: {
    width: 21,
    height: 21,
    borderRadius: 11,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  buttonSection: {
    marginHorizontal: 19,
    marginTop: 20,
    gap: 10,
  },

  glassButton: {
    minHeight: 50,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.72)",
    borderWidth: 1.2,
    borderColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    shadowColor: "#AAB1D1",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 2,
  },

  buttonIcon: {
    width: 27,
    height: 27,
    borderRadius: 9,
    backgroundColor: "#EEF0FF",
    alignItems: "center",
    justifyContent: "center",
  },

  glassButtonText: {
    fontSize: 14,
    fontFamily: "Outfit_600SemiBold",
    color: PRIMARY,
  },
});