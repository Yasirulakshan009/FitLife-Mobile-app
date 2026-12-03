import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  Alert,
  ActivityIndicator,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";
import { ChevronRight, UserRound } from "lucide-react-native";

import {
  doc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";

import { auth, db } from "../../services/firebase/firebaseConfig";

import {
    calculateNutritionGoals,
    type Gender,
    type ActivityLevel,
    type FitnessGoal,
} from "../../utils/nutritionCalculator";

const activityOptions = [
  {
    label: "Sedentary",
    description: "Mostly sitting with little daily movement.",
  },
  {
    label: "Lightly Active",
    description: "Some walking or light physical activities.",
  },
  {
    label: "Moderately Active",
    description: "Regular walking, exercise or an active daily routine.",
  },
  {
    label: "Very Active",
    description: "Frequent exercise or a physically active lifestyle.",
  },
  {
    label: "Extremely Active",
    description: "Heavy physical work or intense daily activity.",
  },
];

const goalOptions = [
  {
    label: "Lose Weight",
    description: "Reduce body weight gradually.",
  },
  {
    label: "Maintain Weight",
    description: "Maintain your current body weight.",
  },
  {
    label: "Gain Weight",
    description: "Increase your overall body weight.",
  },
  {
    label: "Build Muscle",
    description: "Support muscle growth with appropriate nutrition.",
  },
  {
    label: "Improve General Health",
    description: "Focus on balanced nutrition and healthy habits.",
  },
];


export default function PersonalSetupScreen() {
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("Male");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [targetWeight, setTargetWeight] = useState("");

  const [activity, setActivity] = useState("Moderately Active");
  const [goal, setGoal] = useState("Build Muscle");

  const [isSaving, setIsSaving] = useState(false);

  const handleContinue = async () => {
    if (
      !age.trim() ||
      !height.trim() ||
      !weight.trim() ||
      !targetWeight.trim()
    ) {
      Alert.alert(
        "Missing Details",
        "Please complete all personal details."
      );
      return;
    }

    const ageValue = Number(age);
    const heightValue = Number(height);
    const weightValue = Number(weight);
    const targetWeightValue = Number(targetWeight);

    if (
      !Number.isFinite(ageValue) ||
      !Number.isFinite(heightValue) ||
      !Number.isFinite(weightValue) ||
      !Number.isFinite(targetWeightValue)
    ) {
      Alert.alert(
        "Invalid Details",
        "Please enter valid numbers."
      );
      return;
    }

    if (
      ageValue < 18 ||
      ageValue > 100 ||
      heightValue < 100 ||
      heightValue > 250 ||
      weightValue < 25 ||
      weightValue > 300 ||
      targetWeightValue < 25 ||
      targetWeightValue > 300
    ) {
      Alert.alert(
        "Invalid Details",
        "Please enter an age between 18 and 100, height between 100 and 250 cm, and weights between 25 and 300 kg."
      );
      return;
    }

    const currentUser = auth.currentUser;

    if (!currentUser) {
      Alert.alert(
        "Authentication Error",
        "Please log in again to continue."
      );
      return;
    }

    try {
      setIsSaving(true);

      const nutritionGoals = calculateNutritionGoals({
        age: ageValue,
        height: heightValue,
        weight: weightValue,
        gender: gender as Gender,
        activity: activity as ActivityLevel,
        goal: goal as FitnessGoal,
      });

      if (
        nutritionGoals.dailyCalories <= 0 ||
        nutritionGoals.carbs < 0
      ) {
        Alert.alert(
          "Calculation Error",
          "We could not calculate suitable nutrition targets from these details."
        );
        return;
      }

      const userData = {
        personalDetails: {
          age: ageValue,
          gender,
          height: heightValue,
          currentWeight: weightValue,
          targetWeight: targetWeightValue,
          activityLevel: activity,
          fitnessGoal: goal,
        },

        nutritionGoals: {
          bmr: nutritionGoals.bmr,
          tdee: nutritionGoals.tdee,
          activityFactor: nutritionGoals.activityFactor,
          calorieAdjustment: nutritionGoals.calorieAdjustment,
          dailyCalories: nutritionGoals.dailyCalories,
          protein: nutritionGoals.protein,
          proteinFactor: nutritionGoals.proteinFactor,
          carbs: nutritionGoals.carbs,
          fat: nutritionGoals.fat,
        },

        calculationMethod: "Mifflin-St Jeor",
        calculationVersion: 2,
        onboardingCompleted: true,
        updatedAt: serverTimestamp(),
      };

      await setDoc(
        doc(db, "users", currentUser.uid),
        userData,
        { merge: true }
      );

      Alert.alert(
        "Setup Completed!",
        `Your daily nutrition goals are ready.\n\nCalories: ${nutritionGoals.dailyCalories} kcal\nProtein: ${nutritionGoals.protein} g\nCarbs: ${nutritionGoals.carbs} g\nFat: ${nutritionGoals.fat} g`
      );

    } catch (error) {
      console.error("Personal setup error:", error);

      Alert.alert(
        "Something Went Wrong",
        "Your details could not be saved. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const OptionButton = ({
    label,
    selected,
    onPress,
    description,
  }: {
    label: string;
    selected: boolean;
    onPress: () => void;
    description?: string;
  }) => (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      style={[
        styles.optionButton,
        description && styles.descriptiveOption,
        selected && styles.selectedOption,
      ]}
    >
      <View style={styles.optionContent}>
        <Text
          style={[
            styles.optionText,
            selected && styles.selectedOptionText,
          ]}
        >
          {label}
        </Text>

        {description ? (
          <Text style={styles.optionDescription}>
            {description}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );

  const NumberInput = ({
    label,
    value,
    onChangeText,
    placeholder,
    unit,
  }: {
    label: string;
    value: string;
    onChangeText: (text: string) => void;
    placeholder: string;
    unit: string;
  }) => (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>

      <View style={styles.inputWrapper}>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={(text) =>
            onChangeText(text.replace(/[^0-9.]/g, ""))
          }
          placeholder={placeholder}
          placeholderTextColor="#8A9BB0"
          keyboardType="decimal-pad"
          maxLength={6}
        />

        <Text style={styles.unitText}>{unit}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <LinearGradient
        colors={["#DCEAFF", "#F1F5FF", "#FFFFFF"]}
        style={styles.background}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <UserRound size={25} color="#007AFF" />
          </View>

          <Text style={styles.stepText}>
            PERSONAL SETUP
          </Text>

          <Text style={styles.title}>
            Let's get to{"\n"}know your body.
          </Text>

          <Text style={styles.subtitle}>
            Tell us about your body, daily lifestyle and
            personal goals to calculate your nutrition targets.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Basic Information
          </Text>

          <NumberInput
            label="Age"
            value={age}
            onChangeText={setAge}
            placeholder="Enter your age"
            unit="Years"
          />

          <Text style={styles.inputLabel}>Gender</Text>

          <View style={styles.optionRow}>
            {["Male", "Female", "Other"].map((item) => (
              <OptionButton
                key={item}
                label={item}
                selected={gender === item}
                onPress={() => setGender(item)}
              />
            ))}
          </View>

          <NumberInput
            label="Height"
            value={height}
            onChangeText={setHeight}
            placeholder="Enter your height"
            unit="cm"
          />

          <NumberInput
            label="Current Weight"
            value={weight}
            onChangeText={setWeight}
            placeholder="Enter your current weight"
            unit="kg"
          />

          <NumberInput
            label="Target Weight"
            value={targetWeight}
            onChangeText={setTargetWeight}
            placeholder="Enter your target weight"
            unit="kg"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Your Daily Activity
          </Text>

          <Text style={styles.sectionDescription}>
            Choose the option that best describes your usual
            daily lifestyle, including work and exercise.
          </Text>

          <View style={styles.optionColumn}>
            {activityOptions.map((item) => (
              <OptionButton
                key={item.label}
                label={item.label}
                description={item.description}
                selected={activity === item.label}
                onPress={() => setActivity(item.label)}
              />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Your Main Goal
          </Text>

          <Text style={styles.sectionDescription}>
            What would you like to achieve?
          </Text>

          <View style={styles.optionColumn}>
            {goalOptions.map((item) => (
              <OptionButton
                key={item.label}
                label={item.label}
                description={item.description}
                selected={goal === item.label}
                onPress={() => setGoal(item.label)}
              />
            ))}
          </View>
        </View>

        <Pressable
          onPress={handleContinue}
          disabled={isSaving}
          style={({ pressed }) => [
            styles.continueButton,
            pressed && !isSaving && styles.buttonPressed,
            isSaving && styles.disabledButton,
          ]}
        >
          <LinearGradient
            colors={["#1688FF", "#007AFF", "#0063D1"]}
            style={styles.buttonGradient}
          >
            {isSaving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Text style={styles.continueText}>
                  Calculate My Goals
                </Text>

                <ChevronRight size={22} color="#FFFFFF" />
              </>
            )}
          </LinearGradient>
        </Pressable>

        <Text style={styles.footerText}>
          Your nutrition targets are estimates based on
          your information. Individual requirements may vary.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F1F5FF",
  },

  background: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },

  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 65,
    paddingBottom: 45,
  },

  header: {
    marginBottom: 30,
  },

  headerIcon: {
    width: 52,
    height: 52,
    borderRadius: 17,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#B8D9FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },

  stepText: {
    color: "#007AFF",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 2,
    marginBottom: 10,
  },

  title: {
    color: "#17365D",
    fontSize: 32,
    fontWeight: "900",
    lineHeight: 39,
  },

  subtitle: {
    color: "#526B89",
    fontSize: 14,
    lineHeight: 21,
    marginTop: 12,
    maxWidth: 310,
  },

  section: {
    backgroundColor: "rgba(255,255,255,0.78)",
    borderRadius: 23,
    borderWidth: 1,
    borderColor: "#D5E6FF",
    padding: 18,
    marginBottom: 20,
    gap: 13,
  },

  sectionTitle: {
    color: "#17365D",
    fontSize: 18,
    fontWeight: "800",
  },

  sectionDescription: {
    color: "#71839B",
    fontSize: 13,
    lineHeight: 19,
    marginTop: -7,
  },

  inputGroup: {
    gap: 8,
  },

  inputLabel: {
    color: "#29496D",
    fontSize: 13,
    fontWeight: "700",
  },

  inputWrapper: {
    height: 53,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F6FAFF",
    borderWidth: 1,
    borderColor: "#C8DFFF",
    borderRadius: 14,
    paddingHorizontal: 14,
  },

  input: {
    flex: 1,
    height: "100%",
    color: "#17365D",
    fontSize: 15,
    fontWeight: "600",
  },

  unitText: {
    color: "#007AFF",
    fontSize: 12,
    fontWeight: "700",
  },

  optionRow: {
    flexDirection: "row",
    gap: 8,
  },

  optionColumn: {
    gap: 9,
  },

  optionButton: {
    flex: 1,
    minHeight: 45,
    paddingHorizontal: 13,
    paddingVertical: 12,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 13,
    backgroundColor: "#F5F9FF",
    borderWidth: 1,
    borderColor: "#D5E6FF",
  },

  descriptiveOption: {
    alignItems: "flex-start",
    minHeight: 65,
  },

  optionContent: {
    gap: 5,
  },

  optionDescription: {
    color: "#71839B",
    fontSize: 12,
    lineHeight: 17,
  },

  selectedOption: {
    backgroundColor: "#E5F1FF",
    borderColor: "#007AFF",
    borderWidth: 1.5,
  },

  optionText: {
    color: "#526B89",
    fontSize: 13,
    fontWeight: "600",
  },

  selectedOptionText: {
    color: "#007AFF",
    fontWeight: "800",
  },

  continueButton: {
    borderRadius: 17,
    overflow: "hidden",
    marginTop: 5,
    elevation: 4,
    shadowColor: "#007AFF",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
  },

  buttonGradient: {
    minHeight: 57,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  continueText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },

  buttonPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },

  disabledButton: {
    opacity: 0.7,
  },

  footerText: {
    color: "#8295AB",
    fontSize: 11,
    textAlign: "center",
    lineHeight: 17,
    marginTop: 16,
    paddingHorizontal: 15,
  },
});
