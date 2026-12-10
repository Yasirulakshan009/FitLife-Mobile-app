
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  TextInput,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { ArrowLeft, Check, Target } from "lucide-react-native";
import { useNavigation } from "@react-navigation/native";

import {
  doc,
  onSnapshot,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";

import { auth, db } from "../../services/firebase/firebaseConfig";

import {
  calculateNutritionGoals,
  ActivityLevel,
  Gender,
  FitnessGoal,
} from "../../utils/nutritionCalculator";

import { Colors } from "../../theme/colors";

const fitnessGoals: {
  value: FitnessGoal;
  title: string;
  description: string;
}[] = [
  {
    value: "Lose Weight",
    title: "Lose Weight",
    description: "Reduce body weight and body fat",
  },
  {
    value: "Maintain Weight",
    title: "Maintain Weight",
    description: "Maintain your current body weight",
  },
  {
    value: "Gain Weight",
    title: "Gain Weight",
    description: "Increase your overall body weight",
  },
  {
    value: "Build Muscle",
    title: "Build Muscle",
    description: "Build muscle mass and strength",
  },
  {
    value: "Improve General Health",
    title: "Improve General Health",
    description: "Focus on a healthy lifestyle",
  },
];

const EditGoalSettingScreen = () => {
  const navigation = useNavigation<any>();

  const [targetWeight, setTargetWeight] = useState("");
  const [selectedGoal, setSelectedGoal] =
    useState<FitnessGoal>("Build Muscle");

  const [personalDetails, setPersonalDetails] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const user = auth.currentUser;

    if (!user) {
      setIsLoading(false);
      return;
    }

    const userRef = doc(db, "users", user.uid);

    const unsubscribe = onSnapshot(
      userRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          const details = data.personalDetails;

          if (details) {
            setPersonalDetails(details);
            setTargetWeight(String(details.targetWeight ?? ""));
            setSelectedGoal(
              details.fitnessGoal ?? "Build Muscle"
            );
          }
        }

        setIsLoading(false);
      },
      (error) => {
        console.log("Goal settings loading error:", error);
        Alert.alert("Error", "Unable to load your goal settings.");
        setIsLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  const handleSave = async () => {
    const user = auth.currentUser;

    if (!user || !personalDetails) {
      Alert.alert("Error", "User details could not be loaded.");
      return;
    }

    const target = Number(targetWeight);

    if (!targetWeight.trim() || isNaN(target)) {
      Alert.alert("Invalid Weight", "Please enter your target weight.");
      return;
    }

    if (target < 25 || target > 300) {
      Alert.alert(
        "Invalid Weight",
        "Target weight must be between 25 kg and 300 kg."
      );
      return;
    }

    setIsSaving(true);

    try {
      const age = Number(personalDetails.age);
      const height = Number(personalDetails.height);
      const currentWeight = Number(personalDetails.currentWeight);

      const gender = personalDetails.gender as Gender;
      const activity = personalDetails.activityLevel as ActivityLevel;

      const newNutritionGoals = calculateNutritionGoals({
        age,
        height,
        weight: currentWeight,
        gender,
        activity,
        goal: selectedGoal,
      });

      await setDoc(
        doc(db, "users", user.uid),
        {
          personalDetails: {
            ...personalDetails,
            targetWeight: target,
            fitnessGoal: selectedGoal,
          },
          nutritionGoals: newNutritionGoals,
          calculationMethod: "Mifflin-St Jeor",
          calculationVersion: 2,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      Alert.alert("Success", "Your goal settings have been updated.", [
        {
          text: "OK",
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error) {
      console.log("Goal settings save error:", error);
      Alert.alert("Error", "Something went wrong while saving.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={["top", "left", "right"]}
    >
      <StatusBar barStyle="dark-content" />

      <View style={styles.topBar}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <ArrowLeft size={23} color="#25264A" />
        </Pressable>

        <Text style={styles.headerTitle}>Goal Setting</Text>

        <View style={styles.headerRightSpace} />
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4A55D6" />
        </View>
      ) : (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.scrollContent}
          >
            <View style={styles.introSection}>
              <View style={styles.introIcon}>
                <Target size={25} color="#4A55D6" />
              </View>

              <Text style={styles.heading}>
                Set Your Fitness Goals
              </Text>

              <Text style={styles.subHeading}>
                Choose your target weight and fitness goal.
                We'll adjust your nutrition targets accordingly.
              </Text>
            </View>

            {/* Target Weight */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Target Weight</Text>
              <Text style={styles.sectionDescription}>
                What weight are you aiming to achieve?
              </Text>

              <View style={styles.weightInputContainer}>
                <TextInput
                  value={targetWeight}
                  onChangeText={setTargetWeight}
                  keyboardType="decimal-pad"
                  placeholder="Enter target weight"
                  placeholderTextColor="#9296AA"
                  style={styles.weightInput}
                  maxLength={6}
                />

                <Text style={styles.kgText}>kg</Text>
              </View>

              <Text style={styles.helperText}>
                Enter a value between 25 kg and 300 kg.
              </Text>
            </View>

            {/* Fitness Goal */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Fitness Goal</Text>
              <Text style={styles.sectionDescription}>
                Select what you want to achieve.
              </Text>

              <View style={styles.optionsContainer}>
                {fitnessGoals.map((goal) => {
                  const isSelected = selectedGoal === goal.value;

                  return (
                    <Pressable
                      key={goal.value}
                      onPress={() => setSelectedGoal(goal.value)}
                      style={[
                        styles.goalOption,
                        isSelected && styles.selectedGoalOption,
                      ]}
                    >
                      <View style={styles.goalTextContainer}>
                        <Text
                          style={[
                            styles.goalTitle,
                            isSelected && styles.selectedGoalTitle,
                          ]}
                        >
                          {goal.title}
                        </Text>

                        <Text style={styles.goalDescription}>
                          {goal.description}
                        </Text>
                      </View>

                      <View
                        style={[
                          styles.radioOuter,
                          isSelected && styles.radioOuterSelected,
                        ]}
                      >
                        {isSelected && (
                          <View style={styles.radioInner} />
                        )}
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Save Button */}
            <Pressable
              onPress={handleSave}
              disabled={isSaving}
              style={({ pressed }) => [
                styles.saveButton,
                pressed && { opacity: 0.85 },
                isSaving && { opacity: 0.7 },
              ]}
            >
              <LinearGradient
                colors={["#5965E8", "#414CC7"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.saveGradient}
              >
                {isSaving ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <>
                    <Check size={20} color="#FFFFFF" />
                    <Text style={styles.saveButtonText}>
                      Save Changes
                    </Text>
                  </>
                )}
              </LinearGradient>
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
};

export default EditGoalSettingScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },

  topBar: {
    height: 58,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#414CC7",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 7,
    elevation: 3,
  },

  headerTitle: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 19,
    color: "#20213F",
  },

  headerRightSpace: {
    width: 42,
  },

  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 40,
  },

  introSection: {
    alignItems: "center",
    marginBottom: 30,
  },

  introIcon: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: "#EEF0FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 13,
  },

  heading: {
    fontFamily: "Outfit_700Bold",
    fontSize: 25,
    color: "#20213F",
    textAlign: "center",
  },

  subHeading: {
    fontFamily: "Outfit_400Regular",
    fontSize: 14,
    color: "#71809B",
    textAlign: "center",
    lineHeight: 21,
    marginTop: 7,
    paddingHorizontal: 10,
  },

  section: {
    marginBottom: 27,
  },

  sectionTitle: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 19,
    color: "#20213F",
  },

  sectionDescription: {
    fontFamily: "Outfit_400Regular",
    fontSize: 13,
    color: "#7C849B",
    marginTop: 4,
    marginBottom: 13,
  },

  weightInputContainer: {
    height: 58,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DDE0F5",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 17,
    shadowColor: "#4A55D6",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },

  weightInput: {
    flex: 1,
    fontFamily: "Outfit_500Medium",
    fontSize: 17,
    color: "#25264A",
    paddingVertical: 0,
  },

  kgText: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 16,
    color: "#5965D8",
  },

  helperText: {
    fontFamily: "Outfit_400Regular",
    fontSize: 11,
    color: "#9296AA",
    marginTop: 7,
  },

  optionsContainer: {
    gap: 11,
  },

  goalOption: {
    minHeight: 76,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E1E3F1",
    paddingHorizontal: 16,
    paddingVertical: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: "#4A55D6",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 7,
    elevation: 2,
  },

  selectedGoalOption: {
    borderColor: "#5965D8",
    backgroundColor: "#F2F3FF",
    borderWidth: 1.5,
  },

  goalTextContainer: {
    flex: 1,
    paddingRight: 12,
  },

  goalTitle: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 15,
    color: "#292A49",
  },

  selectedGoalTitle: {
    color: "#4A55D6",
  },

  goalDescription: {
    fontFamily: "Outfit_400Regular",
    fontSize: 12,
    color: "#858BA1",
    marginTop: 4,
  },

  radioOuter: {
    width: 21,
    height: 21,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: "#C5C9D9",
    alignItems: "center",
    justifyContent: "center",
  },

  radioOuterSelected: {
    borderColor: "#5965D8",
  },

  radioInner: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: "#5965D8",
  },

  saveButton: {
    borderRadius: 16,
    overflow: "hidden",
    marginTop: 2,
    shadowColor: "#414CC7",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 9,
    elevation: 5,
  },

  saveGradient: {
    height: 55,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },

  saveButtonText: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 16,
    color: "#FFFFFF",
  },
});
