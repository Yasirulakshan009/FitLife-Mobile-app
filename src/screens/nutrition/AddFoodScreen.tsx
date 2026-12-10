import React, { useState, useMemo } from "react";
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

import {
  ArrowLeft,
  Plus,
  Search,
  X,
  Utensils,
  Check,
  Clock3,
} from "lucide-react-native";

type Props = {
  mealTitle: string;
  onBack: () => void;
  onAddFood: (food: {
    name: string;
    detail: string;
    kcal: number | null;
  }) => void;
};

type FoodItem = {
  name: string;
  category: string;
};

const BLUE = "#5F7CEA";
const PRIMARY = "#4A55D6";
const TEXT_DARK = "#20233A";
const TEXT_MUTED = "#8A8FA5";

const servingUnits = [
  "Gram (g)",
  "Pieces",
  "Tablespoon (tbsp)",
  "Teaspoon (tsp)",
  "Cup",
  "Milliliter (ml)",
];

const sampleFoods: FoodItem[] = [
  { name: "White Rice", category: "Rice & Grains" },
  { name: "Red Rice", category: "Rice & Grains" },
  { name: "Fried Rice", category: "Rice & Grains" },
  { name: "String Hoppers", category: "Sri Lankan Food" },
  { name: "Hoppers", category: "Sri Lankan Food" },
  { name: "Kiribath", category: "Sri Lankan Food" },
  { name: "Chicken Curry", category: "Meat & Poultry" },
  { name: "Fish Curry", category: "Seafood" },
  { name: "Dhal Curry", category: "Sri Lankan Food" },
  { name: "Potato Curry", category: "Vegetables" },
  { name: "Green Beans Curry", category: "Vegetables" },
  { name: "Pol Sambol", category: "Sri Lankan Food" },
  { name: "Coconut Roti", category: "Sri Lankan Food" },
  { name: "Egg", category: "Eggs" },
  { name: "Boiled Egg", category: "Eggs" },
  { name: "Banana", category: "Fruits" },
  { name: "Papaya", category: "Fruits" },
  { name: "Chicken Kottu", category: "Sri Lankan Food" },
  { name: "Vegetable Kottu", category: "Sri Lankan Food" },
];

export default function AddFoodScreen({ mealTitle, onBack, onAddFood }: Props) {
  const insets = useSafeAreaInsets();

  const [foodName, setFoodName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [selectedUnit, setSelectedUnit] = useState("Gram (g)");

  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);

  const [showUnitDropdown, setShowUnitDropdown] = useState(false);

  const [showInputError, setShowInputError] = useState(false);

  const [calculated, setCalculated] = useState(false);

  const [showSearchResults, setShowSearchResults] = useState(false);

  const [showAllFoods, setShowAllFoods] = useState(false);

  const filteredFoods = useMemo(() => {
    const search = foodName.trim().toLowerCase();

    if (!search) {
      return sampleFoods.slice(0, 6);
    }

    return sampleFoods.filter((food) =>
      food.name.toLowerCase().includes(search)
    );
  }, [foodName]);

  const resetCalculation = () => {
    setCalculated(false);
    setShowInputError(false);
  };

  const handleFoodSearch = (value: string) => {
    setFoodName(value);
    setSelectedFood(null);
    setShowSearchResults(true);
    setShowAllFoods(false);
    resetCalculation();
  };

  const handleSelectFood = (food: FoodItem) => {
    setFoodName(food.name);
    setSelectedFood(food);
    setShowSearchResults(false);
    setShowAllFoods(false);
    resetCalculation();
  };

  const handleCalculate = () => {
    if (
      !foodName.trim() ||
      !quantity.trim() ||
      !Number.isFinite(Number(quantity)) ||
      Number(quantity) <= 0 ||
      !selectedFood
    ) {
      setShowInputError(true);
      return;
    }

    setShowInputError(false);
    setCalculated(true);
  };

  const handleAddFood = () => {
    if (!foodName.trim() || !quantity.trim() || !calculated || !selectedFood) {
      return;
    }

    onAddFood({
      name: selectedFood.name,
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
            {/* Header */}

            <View style={[styles.header, { paddingTop: 5 }]}>
              <Pressable
                onPress={onBack}
                style={styles.backButton}
                hitSlop={10}
              >
                <ArrowLeft size={25} color={TEXT_DARK} strokeWidth={2.5} />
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
                {
                  paddingBottom: Math.max(insets.bottom, 24) + 20,
                },
              ]}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              showsVerticalScrollIndicator={false}
            >
              {/* Food Information */}

              <Text style={styles.sectionTitle}>Food Information</Text>

              {/* Search Input */}

              <Text style={styles.inputLabel}>Search food</Text>

              <View style={styles.searchContainer}>
                <Search size={19} color={TEXT_MUTED} />

                <TextInput
                  value={foodName}
                  onChangeText={handleFoodSearch}
                  onFocus={() => {
                    setShowSearchResults(true);
                    setShowAllFoods(false);
                  }}
                  placeholder="Search food name..."
                  placeholderTextColor="#A6AABC"
                  style={styles.searchInput}
                  returnKeyType="search"
                  autoCorrect={false}
                />

                {foodName.length > 0 && (
                  <Pressable
                    onPress={() => {
                      setFoodName("");
                      setSelectedFood(null);
                      setShowSearchResults(true);
                      setShowAllFoods(true);
                      resetCalculation();
                    }}
                  >
                    <X size={19} color={TEXT_MUTED} />
                  </Pressable>
                )}
              </View>

              {/* Search Results */}

              {showSearchResults && (
                <View style={styles.searchResults}>
                  <View style={styles.resultHeader}>
                    <Text style={styles.resultHeading}>
                      {foodName.trim() ? "Search Results" : "Popular Foods"}
                    </Text>

                    <Text style={styles.resultCount}>
                      {filteredFoods.length} foods
                    </Text>
                  </View>

                  {filteredFoods.length > 0 ? (
                    filteredFoods.map((food) => {
                      const isSelected = selectedFood?.name === food.name;

                      return (
                        <Pressable
                          key={food.name}
                          style={styles.resultItem}
                          onPress={() => handleSelectFood(food)}
                        >
                          <View style={styles.foodResultIcon}>
                            <Utensils size={17} color={PRIMARY} />
                          </View>

                          <View style={styles.resultInfo}>
                            <Text style={styles.resultName}>{food.name}</Text>

                            <Text style={styles.resultCategory}>
                              {food.category}
                            </Text>
                          </View>

                          {isSelected ? (
                            <Check size={19} color={PRIMARY} />
                          ) : (
                            <Plus size={19} color={TEXT_MUTED} />
                          )}
                        </Pressable>
                      );
                    })
                  ) : (
                    <View style={styles.noResults}>
                      <Search size={23} color="#A6AABC" />

                      <Text style={styles.noResultsTitle}>No food found</Text>

                      <Text style={styles.noResultsText}>
                        Try searching with another food name.
                      </Text>
                    </View>
                  )}

                  <Pressable
                    style={styles.closeResults}
                    onPress={() => setShowSearchResults(false)}
                  >
                    <Text style={styles.closeResultsText}>Close Results</Text>
                  </Pressable>
                </View>
              )}

              {/* Selected Food */}

              {selectedFood && (
                <View style={styles.selectedFoodCard}>
                  <View style={styles.selectedFoodIcon}>
                    <Check size={16} color="#FFFFFF" strokeWidth={3} />
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={styles.selectedFoodLabel}>SELECTED FOOD</Text>

                    <Text style={styles.selectedFoodName}>
                      {selectedFood.name}
                    </Text>
                  </View>

                  <Pressable
                    onPress={() => {
                      setSelectedFood(null);
                      setFoodName("");
                      setShowSearchResults(true);
                      resetCalculation();
                    }}
                  >
                    <X size={19} color={TEXT_MUTED} />
                  </Pressable>
                </View>
              )}

              {/* Serving Size */}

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
                  <Text style={styles.unitButtonText} numberOfLines={1}>
                    {selectedUnit}
                  </Text>

                  <Text style={styles.dropdownArrow}>⌄</Text>
                </Pressable>
              </View>

              {/* Unit Dropdown */}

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

                      {selectedUnit === unit && (
                        <Check size={17} color={PRIMARY} />
                      )}
                    </Pressable>
                  ))}
                </View>
              )}

              {/* Input Error */}

              {showInputError && (
                <Text style={styles.errorText}>
                  Select a food and enter a valid quantity first.
                </Text>
              )}

              {/* Nutrition Preview */}

              <View style={styles.nutritionCard}>
                <View style={styles.previewHeader}>
                  <View>
                    <Text style={styles.previewTitle}>Nutrition Preview</Text>

                    <Text style={styles.previewSubtitle}>
                      {calculated
                        ? `${foodName} · ${quantity} ${selectedUnit}`
                        : "Nutrition values will appear here"}
                    </Text>
                  </View>

                  <View style={styles.previewIcon}>
                    <Clock3 size={18} color={PRIMARY} />
                  </View>
                </View>

                <View style={styles.previewGrid}>
                  {[
                    {
                      value: "--",
                      label: "Calories",
                      unit: "kcal",
                    },
                    {
                      value: "--",
                      label: "Protein",
                      unit: "g",
                    },
                    {
                      value: "--",
                      label: "Carbs",
                      unit: "g",
                    },
                    {
                      value: "--",
                      label: "Fat",
                      unit: "g",
                    },
                  ].map((item) => (
                    <View key={item.label} style={styles.previewItem}>
                      <Text style={styles.previewValue}>{item.value}</Text>

                      <Text style={styles.previewLabel}>{item.label}</Text>

                      <Text style={styles.previewUnit}>{item.unit}</Text>
                    </View>
                  ))}
                </View>

                <Text style={styles.previewNote}>
                  Nutrition information will be available after connecting the
                  food database.
                </Text>
              </View>

              {/* Calculate */}

              <Pressable
                onPress={handleCalculate}
                style={styles.calculateButton}
              >
                <Text style={styles.calculateButtonText}>
                  {calculated ? "Recalculate Nutrition" : "Calculate Nutrition"}
                </Text>
              </Pressable>

              {/* Add Food */}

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

  // Header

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
    color: TEXT_MUTED,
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

  // Search

  searchContainer: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: "#E1E4F0",
    backgroundColor: "#FAFAFD",
    borderRadius: 13,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },

  searchInput: {
    flex: 1,
    height: 50,
    fontFamily: "Outfit_400Regular",
    fontSize: 15,
    color: TEXT_DARK,
  },

  // Search Results

  searchResults: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E9EAF2",
    borderRadius: 15,
    padding: 12,
    marginBottom: 20,
    shadowColor: "#30375B",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 7,
    elevation: 2,
  },

  resultHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 3,
    marginBottom: 8,
  },

  resultHeading: {
    fontFamily: "Outfit_700Bold",
    fontSize: 14,
    color: TEXT_DARK,
  },

  resultCount: {
    fontFamily: "Outfit_400Regular",
    fontSize: 11,
    color: TEXT_MUTED,
  },

  resultItem: {
    minHeight: 57,
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#F1F2F7",
    gap: 11,
  },

  foodResultIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: "#EEF0FF",
    alignItems: "center",
    justifyContent: "center",
  },

  resultInfo: {
    flex: 1,
  },

  resultName: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 14,
    color: TEXT_DARK,
  },

  resultCategory: {
    fontFamily: "Outfit_400Regular",
    fontSize: 11,
    color: TEXT_MUTED,
    marginTop: 2,
  },

  noResults: {
    alignItems: "center",
    paddingVertical: 22,
    gap: 7,
  },

  noResultsTitle: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 14,
    color: TEXT_DARK,
  },

  noResultsText: {
    fontFamily: "Outfit_400Regular",
    fontSize: 12,
    color: TEXT_MUTED,
    textAlign: "center",
  },

  closeResults: {
    alignItems: "center",
    paddingTop: 12,
  },

  closeResultsText: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 12,
    color: PRIMARY,
  },

  selectedFoodCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    backgroundColor: "#EEF0FF",
    borderRadius: 13,
    padding: 12,
    marginBottom: 20,
  },

  selectedFoodIcon: {
    width: 29,
    height: 29,
    borderRadius: 10,
    backgroundColor: PRIMARY,
    alignItems: "center",
    justifyContent: "center",
  },

  selectedFoodLabel: {
    fontFamily: "Outfit_700Bold",
    fontSize: 9,
    letterSpacing: 0.8,
    color: TEXT_MUTED,
  },

  selectedFoodName: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 15,
    color: TEXT_DARK,
    marginTop: 2,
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
    fontSize: 14,
    color: TEXT_DARK,
    flex: 1,
  },

  dropdownArrow: {
    fontSize: 22,
    color: TEXT_DARK,
    marginLeft: 5,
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
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F5",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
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
    fontSize: 13,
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
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },

  previewTitle: {
    fontFamily: "Outfit_700Bold",
    fontSize: 21,
    color: TEXT_DARK,
  },

  previewSubtitle: {
    fontFamily: "Outfit_400Regular",
    fontSize: 13,
    color: "#85899C",
    marginTop: 4,
  },

  previewIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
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
    fontSize: 12,
    color: "#85899C",
    marginTop: 14,
    lineHeight: 19,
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
