
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { ArrowLeft, ChevronsUpDown } from "lucide-react-native";

import { estimateFoodNutrition } from "../../services/geminiService";
import type { FoodNutrition } from "../../services/firebase/foodService";

type FoodItem = FoodNutrition & {
  name: string;
  detail: string;
  kcal: number | null;
  quantity?: string;
  unit?: string;
};

type Props = {
  food: FoodItem;
  onClose: () => void;
  onDelete: () => void;
  onUpdate: (
    quantity: string,
    unit: string,
    nutrition: FoodNutrition
  ) => void;
};

const BLUE = "#5F7CEA";
const TEXT_DARK = "#20233A";
const RED = "#E45C69";
const FOOD_DESCRIPTION = "Freshly prepared food, ready to enjoy.";

const servingUnits = [
  "Pieces",
  "Gram (g)",
  "Milliliter (ml)",
  "Tablespoon (15 ml)",
  "Teaspoon (5 ml)",
];

const getServing = (food: FoodItem) => ({
  quantity:
    food.quantity ?? food.detail.match(/\d+(\.\d+)?/)?.[0] ?? "1",
  unit: food.unit ?? "Gram (g)",
});

export default function FoodDetailsSheet({
  food,
  onClose,
  onDelete,
  onUpdate,
}: Props) {
  const insets = useSafeAreaInsets();
  const initial = getServing(food);

  const [quantity, setQuantity] = useState(initial.quantity);
  const [unit, setUnit] = useState(initial.unit);
  const [showUnits, setShowUnits] = useState(false);
  const [updating, setUpdating] = useState(false);

  const quantityValid =
    quantity.trim().length > 0 &&
    Number.isFinite(Number(quantity)) &&
    Number(quantity) > 0;

  const handleUpdate = async () => {
    if (!quantityValid || updating) return;

    try {
      setUpdating(true);

      const nutrition = await estimateFoodNutrition(
        food.name,
        Number(quantity),
        unit
      );

      onUpdate(quantity, unit, nutrition);
    } catch (error) {
      Alert.alert(
        "Update Failed",
        error instanceof Error
          ? error.message
          : "Could not calculate nutrition. Please try again."
      );
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete Food",
      `Are you sure you want to delete ${food.name}?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: onDelete,
        },
      ]
    );
  };

  return (
    <Modal
      visible
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.modalRoot}>
        <Pressable style={styles.backdrop} onPress={onClose} />

        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom, 10) },
          ]}
        >
          <View style={styles.handle} />
          <StatusBar barStyle="dark-content" />

          <KeyboardAvoidingView
            style={styles.keyboardContainer}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
          >
            <View style={styles.header}>
              <Pressable
                onPress={onClose}
                style={styles.backButton}
                hitSlop={10}
              >
                <ArrowLeft size={25} color={TEXT_DARK} strokeWidth={2.5} />
              </Pressable>

              <View style={styles.headerText}>
                <Text style={styles.headerTitle}>Food Details</Text>
                <Text style={styles.headerSubtitle}>
                  View and update your food information
                </Text>
              </View>
            </View>

            <ScrollView
              style={styles.scroll}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.foodTitle}>
                <Text style={styles.foodName}>{food.name}</Text>
                <Text style={styles.description}>
                  {FOOD_DESCRIPTION}
                </Text>
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Serving Size</Text>

                <View style={styles.servingRow}>
                  <View style={styles.quantityContainer}>
                    <Text style={styles.inputLabel}>Quantity</Text>

                    <TextInput
                      value={quantity}
                      onChangeText={setQuantity}
                      placeholder="Quantity"
                      placeholderTextColor="#A6AABC"
                      keyboardType="decimal-pad"
                      selectTextOnFocus
                      maxLength={8}
                      style={styles.quantityInput}
                    />
                  </View>

                  <View style={styles.unitContainer}>
                    <Text style={styles.inputLabel}>Unit</Text>

                    <Pressable
                      style={styles.unitButton}
                      onPress={() => setShowUnits((value) => !value)}
                    >
                      <Text
                        style={styles.unitButtonText}
                        numberOfLines={1}
                      >
                        {unit}
                      </Text>

                      <ChevronsUpDown size={17} color={TEXT_DARK} />
                    </Pressable>
                  </View>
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
              </View>

              <View style={styles.nutritionCard}>
                <View style={styles.nutritionHeader}>
                  <Text style={styles.nutritionTitle}>
                    Nutrition Information
                  </Text>
                  <Text style={styles.nutritionSubtitle}>
                    Based on selected serving size
                  </Text>
                </View>

                <View style={styles.macroGrid}>
                  <View style={styles.macroItem}>
                    <Text style={styles.macroValue}>
                      {food.calories === null
                        ? "--"
                        : Number(food.calories.toFixed(1))}
                    </Text>
                    <Text style={styles.macroLabel}>Calories</Text>
                    <Text style={styles.macroUnit}>kcal</Text>
                  </View>

                  <View style={styles.macroItem}>
                    <Text style={styles.macroValue}>
                      {food.protein === null
                        ? "--"
                        : Number(food.protein.toFixed(1))}
                    </Text>
                    <Text style={styles.macroLabel}>Protein</Text>
                    <Text style={styles.macroUnit}>g</Text>
                  </View>

                  <View style={styles.macroItem}>
                    <Text style={styles.macroValue}>
                      {food.carbs === null
                        ? "--"
                        : Number(food.carbs.toFixed(1))}
                    </Text>
                    <Text style={styles.macroLabel}>Carbs</Text>
                    <Text style={styles.macroUnit}>g</Text>
                  </View>

                  <View style={styles.macroItem}>
                    <Text style={styles.macroValue}>
                      {food.fat === null
                        ? "--"
                        : Number(food.fat.toFixed(1))}
                    </Text>
                    <Text style={styles.macroLabel}>Fat</Text>
                    <Text style={styles.macroUnit}>g</Text>
                  </View>
                </View>

                <Text style={styles.nutritionNote}>
                  Nutrition values are based on the selected serving size.
                </Text>
              </View>

              <View style={styles.infoBox}>
                <Text style={styles.infoText}>
                  Change the quantity or unit to update the serving size
                  and nutrition information of this food in your meal.
                </Text>
              </View>

              <View style={styles.actions}>
                <Pressable
                  onPress={handleDelete}
                  style={styles.deleteButton}
                  disabled={updating}
                >
                  <Text style={styles.deleteText}>Delete Food</Text>
                </Pressable>

                <Pressable
                  onPress={handleUpdate}
                  disabled={!quantityValid || updating}
                  style={[
                    styles.updateShadow,
                    (!quantityValid || updating) &&
                      styles.disabledButton,
                  ]}
                >
                  <LinearGradient
                    colors={["#4A55D6", "#7B97F2"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.updateButton}
                  >
                    {updating ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <Text style={styles.updateText}>Update Food</Text>
                    )}
                  </LinearGradient>
                </Pressable>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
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
    backgroundColor: "rgba(15, 18, 35, 0.35)",
  },
  sheet: {
    height: "92%",
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    overflow: "hidden",
    paddingTop: 10,
  },
  handle: {
    width: 42,
    height: 5,
    borderRadius: 5,
    backgroundColor: "#D9DCE8",
    alignSelf: "center",
    marginBottom: 12,
  },
  keyboardContainer: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 22,
    paddingBottom: 17,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F1F6",
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#F2F3FA",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 13,
  },
  headerText: { flex: 1 },
  headerTitle: {
    fontFamily: "Outfit_700Bold",
    fontSize: 25,
    color: TEXT_DARK,
  },
  headerSubtitle: {
    fontFamily: "Outfit_400Regular",
    fontSize: 13,
    color: "#8A8FA5",
    marginTop: 2,
  },
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 23,
    paddingBottom: 28,
  },
  foodTitle: { marginBottom: 23 },
  foodName: {
    fontFamily: "Outfit_700Bold",
    fontSize: 30,
    color: TEXT_DARK,
  },
  description: {
    fontFamily: "Outfit_400Regular",
    fontSize: 14,
    color: "#8A8FA5",
    marginTop: 5,
  },
  section: { marginBottom: 23 },
  sectionTitle: {
    fontFamily: "Outfit_700Bold",
    fontSize: 20,
    color: TEXT_DARK,
    marginBottom: 13,
  },
  servingRow: { flexDirection: "row", gap: 12 },
  quantityContainer: { flex: 0.8 },
  unitContainer: { flex: 1.2 },
  inputLabel: {
    fontFamily: "Outfit_500Medium",
    fontSize: 14,
    color: "#85899C",
    marginBottom: 8,
  },
  quantityInput: {
    height: 50,
    borderWidth: 1,
    borderColor: "#E4E6F0",
    backgroundColor: "#FAFAFD",
    borderRadius: 11,
    paddingHorizontal: 14,
    fontFamily: "Outfit_600SemiBold",
    fontSize: 16,
    color: TEXT_DARK,
  },
  unitButton: {
    height: 50,
    borderWidth: 1,
    borderColor: "#E4E6F0",
    backgroundColor: "#FAFAFD",
    borderRadius: 11,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 5,
  },
  unitButtonText: {
    flex: 1,
    fontFamily: "Outfit_500Medium",
    fontSize: 14,
    color: TEXT_DARK,
  },
  unitDropdown: {
    borderWidth: 1,
    borderColor: "#E4E6F0",
    borderRadius: 11,
    backgroundColor: "#FFFFFF",
    marginTop: 9,
    overflow: "hidden",
  },
  unitOption: {
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F5",
  },
  unitOptionText: {
    fontFamily: "Outfit_500Medium",
    fontSize: 14,
    color: TEXT_DARK,
  },
  selectedUnitText: {
    fontFamily: "Outfit_700Bold",
    color: BLUE,
  },
  nutritionCard: {
    backgroundColor: "#EDEFFF",
    borderRadius: 11,
    borderTopRightRadius: 58,
    padding: 17,
    marginBottom: 18,
  },
  nutritionHeader: { marginBottom: 16 },
  nutritionTitle: {
    fontFamily: "Outfit_700Bold",
    fontSize: 20,
    color: TEXT_DARK,
  },
  nutritionSubtitle: {
    fontFamily: "Outfit_400Regular",
    fontSize: 13,
    color: "#85899C",
    marginTop: 4,
  },
  macroGrid: { flexDirection: "row", flexWrap: "wrap", gap: 9 },
  macroItem: {
    width: "48%",
    flexGrow: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    padding: 13,
  },
  macroValue: {
    fontFamily: "Outfit_700Bold",
    fontSize: 25,
    color: BLUE,
  },
  macroLabel: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 14,
    color: TEXT_DARK,
    marginTop: 4,
  },
  macroUnit: {
    fontFamily: "Outfit_400Regular",
    fontSize: 12,
    color: "#9297AA",
    marginTop: 2,
  },
  nutritionNote: {
    fontFamily: "Outfit_400Regular",
    fontSize: 12,
    lineHeight: 19,
    color: "#85899C",
    marginTop: 13,
  },
  infoBox: {
    backgroundColor: "#E8EDFF",
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 14,
    marginBottom: 21,
  },
  infoText: {
    fontFamily: "Outfit_400Regular",
    fontSize: 13,
    lineHeight: 20,
    color: "#5A6286",
  },
  actions: { flexDirection: "row", gap: 11, marginBottom: 8 },
  deleteButton: {
    flex: 1,
    height: 52,
    borderRadius: 27,
    borderWidth: 1.5,
    borderColor: RED,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  deleteText: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 15,
    color: RED,
  },
  updateShadow: {
    flex: 1,
    borderRadius: 27,
    elevation: 5,
    shadowColor: "#4A55D6",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  updateButton: {
    height: 52,
    borderRadius: 27,
    alignItems: "center",
    justifyContent: "center",
  },
  updateText: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 15,
    color: "#FFFFFF",
  },
  disabledButton: { opacity: 0.45 },
});
