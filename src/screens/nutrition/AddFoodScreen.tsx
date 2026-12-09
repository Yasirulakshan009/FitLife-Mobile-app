import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  StatusBar,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { ArrowLeft, Plus } from "lucide-react-native";

type Props = {
  mealTitle: string;
  onBack: () => void;
  onAddFood: (food: {
    name: string;
    detail: string;
    kcal: number | null;
  }) => void;
};

const BLUE = "#5F7CEA";
const TEXT_DARK = "#20233A";

const servingUnits = [
  "Gram (g)",
  "Pieces",
  "Tablespoon (tbsp)",
  "Teaspoon (tsp)",
  "Milliliter (ml)",
];

export default function AddFoodScreen({ mealTitle, onBack, onAddFood }: Props) {
  const insets = useSafeAreaInsets();

  const [foodName, setFoodName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [selectedUnit, setSelectedUnit] = useState("Gram (g)");
  const [showUnitDropdown, setShowUnitDropdown] = useState(false);
  const [showInputError, setShowInputError] = useState(false);
  const [calculated, setCalculated] = useState(false);

  const resetCalculation = () => {
    setCalculated(false);
    setShowInputError(false);
  };

  const handleCalculate = () => {
    if (
      !foodName.trim() ||
      !quantity.trim() ||
      !Number.isFinite(Number(quantity)) ||
      Number(quantity) <= 0
    ) {
      setShowInputError(true);
      return;
    }

    setShowInputError(false);
    setCalculated(true);
  };

  const handleAddFood = () => {
    if (!foodName.trim() || !quantity.trim() || !calculated) return;

    onAddFood({
      name: foodName.trim(),
      detail: `${quantity} ${selectedUnit}`,
      kcal: null,
    });
  };

  return (
    <Modal
      visible
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onBack}
    >
      <View style={styles.modalRoot}>
        <Pressable style={styles.backdrop} onPress={onBack} />

        <View style={styles.sheet}>
          <View style={styles.handle} />
          <StatusBar barStyle="dark-content" />

          <KeyboardAvoidingView
            style={styles.keyboardContainer}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
          >
            <View style={[styles.header, { paddingTop: 5 }]}>
              <Pressable onPress={onBack} style={styles.backButton} hitSlop={10}>
                <ArrowLeft size={26} color={TEXT_DARK} strokeWidth={2.5} />
              </Pressable>

              <View style={styles.headerTextContainer}>
                <Text style={styles.headerTitle}>Add Food</Text>
                <Text style={styles.headerSubtitle}>
                  Add food to your {mealTitle.toLowerCase()}
                </Text>
              </View>
            </View>

            <ScrollView
              style={styles.scroll}
              contentContainerStyle={[
                styles.scrollContent,
                { paddingBottom: Math.max(insets.bottom, 24) + 20 },
              ]}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              showsVerticalScrollIndicator={false}
            >
              <Text style={styles.sectionTitle}>Food Information</Text>

              <Text style={styles.inputLabel}>Food name</Text>
              <TextInput
                value={foodName}
                onChangeText={(value) => {
                  setFoodName(value);
                  resetCalculation();
                }}
                placeholder="Enter food name"
                placeholderTextColor="#A6AABC"
                style={styles.input}
                returnKeyType="next"
              />

              <Text style={styles.inputLabel}>Serving size</Text>

              <View style={styles.servingRow}>
                <TextInput
                  value={quantity}
                  onChangeText={(value) => {
                    setQuantity(value);
                    resetCalculation();
                  }}
                  placeholder="Quantity"
                  placeholderTextColor="#A6AABC"
                  keyboardType="decimal-pad"
                  style={styles.quantityInput}
                />

                <Pressable
                  style={styles.unitButton}
                  onPress={() => setShowUnitDropdown(!showUnitDropdown)}
                >
                  <Text style={styles.unitButtonText}>{selectedUnit}</Text>
                  <Text style={styles.dropdownArrow}>⌄</Text>
                </Pressable>
              </View>

              {showUnitDropdown && (
                <View style={styles.unitDropdown}>
                  {servingUnits.map((unit) => (
                    <Pressable
                      key={unit}
                      style={styles.unitOption}
                      onPress={() => {
                        setSelectedUnit(unit);
                        setShowUnitDropdown(false);
                        resetCalculation();
                      }}
                    >
                      <Text
                        style={[
                          styles.unitOptionText,
                          selectedUnit === unit && styles.selectedUnitText,
                        ]}
                      >
                        {unit}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}

              {showInputError && (
                <Text style={styles.errorText}>
                  Enter the food name and a valid quantity first.
                </Text>
              )}

              <View style={styles.nutritionCard}>
                <View style={styles.previewHeader}>
                  <View>
                    <Text style={styles.previewTitle}>Nutrition Preview</Text>
                    <Text style={styles.previewSubtitle}>
                      {calculated
                        ? `${foodName.trim()} · ${quantity} ${selectedUnit}`
                        : "Nutrition values will appear here"}
                    </Text>
                  </View>
                </View>

                <View style={styles.previewGrid}>
                  {[
                    { value: "--", label: "Calories", unit: "kcal" },
                    { value: "--", label: "Protein", unit: "g" },
                    { value: "--", label: "Carbs", unit: "g" },
                    { value: "--", label: "Fat", unit: "g" },
                  ].map((item) => (
                    <View key={item.label} style={styles.previewItem}>
                      <Text style={styles.previewValue}>{item.value}</Text>
                      <Text style={styles.previewLabel}>{item.label}</Text>
                      <Text style={styles.previewUnit}>{item.unit}</Text>
                    </View>
                  ))}
                </View>

                <Text style={styles.previewNote}>
                  {calculated
                    ? "Connect the AI nutrition API to display calculated values."
                    : "Enter the food details and calculate to update this preview."}
                </Text>
              </View>

              <Pressable
                onPress={handleCalculate}
                style={styles.calculateButton}
              >
                <Text style={styles.calculateButtonText}>
                  {calculated ? "Recalculate Nutrition" : "Calculate Nutrition"}
                </Text>
              </Pressable>

              <Pressable
                onPress={handleAddFood}
                disabled={!calculated}
                style={[
                  styles.addButtonShadow,
                  !calculated && styles.disabledButton,
                ]}
              >
                <LinearGradient
                  colors={["#4A55D6", "#7B97F2"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.addButton}
                >
                  <Plus size={21} color="#FFFFFF" strokeWidth={2.5} />
                  <Text style={styles.addButtonText}>Add Food</Text>
                </LinearGradient>
              </Pressable>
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
    backgroundColor: "rgba(20, 23, 45, 0.42)",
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

  keyboardContainer: {
    flex: 1,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 22,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F1F6",
  },

  backButton: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: "#F2F3FA",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },

  headerTextContainer: {
    flex: 1,
  },

  headerTitle: {
    fontFamily: "Outfit_700Bold",
    fontSize: 28,
    color: TEXT_DARK,
  },

  headerSubtitle: {
    fontFamily: "Outfit_400Regular",
    fontSize: 15,
    color: "#8A8FA5",
    marginTop: 2,
  },

  scroll: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 25,
  },

  sectionTitle: {
    fontFamily: "Outfit_700Bold",
    fontSize: 21,
    color: TEXT_DARK,
    marginBottom: 20,
  },

  inputLabel: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 16,
    color: TEXT_DARK,
    marginBottom: 9,
  },

  input: {
    height: 50,
    borderWidth: 1,
    borderColor: "#E7E9F2",
    backgroundColor: "#FAFAFD",
    borderRadius: 11,
    paddingHorizontal: 15,
    fontFamily: "Outfit_400Regular",
    fontSize: 14,
    color: TEXT_DARK,
    marginBottom: 20,
  },

  servingRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 18,
  },

  quantityInput: {
    flex: 1,
    height: 50,
    borderWidth: 1,
    borderColor: "#E7E9F2",
    backgroundColor: "#FAFAFD",
    borderRadius: 11,
    paddingHorizontal: 14,
    fontFamily: "Outfit_400Regular",
    fontSize: 15,
    color: TEXT_DARK,
  },

  unitButton: {
    flex: 1,
    height: 50,
    borderWidth: 1,
    borderColor: "#E7E9F2",
    backgroundColor: "#FAFAFD",
    borderRadius: 11,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  unitButtonText: {
    fontFamily: "Outfit_400Regular",
    fontSize: 15,
    color: TEXT_DARK,
  },

  dropdownArrow: {
    fontSize: 22,
    color: TEXT_DARK,
  },

  unitDropdown: {
    borderWidth: 1,
    borderColor: "#E7E9F2",
    borderRadius: 11,
    backgroundColor: "#FFFFFF",
    marginTop: -10,
    marginBottom: 20,
    overflow: "hidden",
  },

  unitOption: {
    paddingVertical: 15,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F5",
  },

  unitOptionText: {
    fontFamily: "Outfit_400Regular",
    fontSize: 14,
    color: TEXT_DARK,
  },

  selectedUnitText: {
    fontFamily: "Outfit_600SemiBold",
    color: BLUE,
  },

  errorText: {
    fontFamily: "Outfit_500Medium",
    fontSize: 14,
    color: "#E85E6B",
    marginTop: -8,
    marginBottom: 15,
  },

  nutritionCard: {
    backgroundColor: "#EDEFFF",
    borderRadius: 10,
    borderTopRightRadius: 80,
    padding: 17,
    marginTop: 8,
    marginBottom: 20,
  },

  previewHeader: {
    flexDirection: "column",
    marginBottom: 18,
  },

  previewTitle: {
    fontFamily: "Outfit_700Bold",
    fontSize: 21,
    color: TEXT_DARK,
  },

  previewSubtitle: {
    fontFamily: "Outfit_400Regular",
    fontSize: 14,
    color: "#85899C",
    marginTop: 4,
  },

  previewGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 9,
  },

  previewItem: {
    width: "48%",
    flexGrow: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    padding: 14,
  },

  previewValue: {
    fontFamily: "Outfit_700Bold",
    fontSize: 25,
    color: BLUE,
  },

  previewLabel: {
    fontFamily: "Outfit_500Medium",
    fontSize: 14,
    color: TEXT_DARK,
    marginTop: 5,
  },

  previewUnit: {
    fontFamily: "Outfit_400Regular",
    fontSize: 13,
    color: "#9297AA",
    marginTop: 3,
  },

  previewNote: {
    fontFamily: "Outfit_400Regular",
    fontSize: 13,
    color: "#85899C",
    marginTop: 14,
    lineHeight: 20,
  },

  calculateButton: {
    height: 50,
    borderWidth: 1.5,
    borderColor: BLUE,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
  },

  calculateButtonText: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 16,
    color: BLUE,
  },

  addButtonShadow: {
    borderRadius: 28,
    elevation: 5,
    shadowColor: "#4A55D6",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 9,
  },

  disabledButton: {
    opacity: 0.45,
  },

  addButton: {
    height: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 28,
  },

  addButtonText: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 16,
    color: "#FFFFFF",
  },
});
