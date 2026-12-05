
import React, { useState } from "react";
import {
  View,
  Text,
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

import NumberInput from "../../components/inputs/NumberInput";
import OptionButton from "../../components/buttons/OptionButton";

import { Typography } from "../../theme/typography";
import { Colors } from "../../theme/colors";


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

// Fitness goal options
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

  // Validate details, calculate nutrition goals and save to Firebase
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

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <UserRound size={25} color="#4A55D6" />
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
            colors={["#5F7CEA", "#4A55D6", "#373FAF"]}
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
    backgroundColor: Colors.light.background,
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
    backgroundColor:Colors.light.surface,
    borderWidth: 1,
    borderColor: "#D8D3F2",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },

  stepText: {
    color: "#4A55D6",
    ...Typography.caption,
    fontFamily: "Outfit_700Bold",
    letterSpacing: 2,
    marginBottom: 10,
  },

  title: {
    color: "#25243A",
    ...Typography.heading,
    fontFamily: "Outfit_800ExtraBold",
    fontSize: 32,
    lineHeight: 39,
  },

  subtitle: {
    color: "#62627A",
    ...Typography.body,
    fontFamily: "Outfit_400Regular",
    fontSize: 14,
    lineHeight: 21,
    marginTop: 12,
    maxWidth: 310,
  },

  section: {
    backgroundColor:Colors.light.surface,
    borderRadius: 23,
    borderWidth: 1,
    borderColor: "#E3DFF5",
    padding: 18,
    marginBottom: 20,
    gap: 13,
  },

  sectionTitle: {
    color: "#25243A",
    ...Typography.title,
    fontFamily: "Outfit_700Bold",
    fontSize: 18,
  },

  sectionDescription: {
    color: "#62627A",
    ...Typography.body,
    fontFamily: "Outfit_400Regular",
    fontSize: 13,
    lineHeight: 19,
    marginTop: -7,
  },

  inputLabel: {
    color: "#3E4260",
    ...Typography.body,
    fontFamily: "Outfit_600SemiBold",
    fontSize: 13,
  },

  optionRow: {
    width: "100%",
    flexDirection: "row",
    gap: 8,
    alignItems: "stretch",
  },

  optionColumn: {
    width: "100%",
    gap: 10,
  },

  continueButton: {
    borderRadius: 17,
    overflow: "hidden",
    marginTop: 5,
    elevation: 4,
    shadowColor: "#4A55D6",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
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
    ...Typography.button,
    fontFamily: "Outfit_700Bold",
    fontSize: 15,
  },

  buttonPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },

  disabledButton: {
    opacity: 0.7,
  },

  footerText: {
    color: "#77778F",
    ...Typography.caption,
    fontFamily: "Outfit_400Regular",
    fontSize: 11,
    textAlign: "center",
    lineHeight: 17,
    marginTop: 16,
    paddingHorizontal: 15,
  },
});
