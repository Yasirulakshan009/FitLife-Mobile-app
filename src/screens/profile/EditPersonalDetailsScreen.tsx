
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { ArrowLeft } from "lucide-react-native";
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
  Gender,
  ActivityLevel,
  FitnessGoal,
} from "../../utils/nutritionCalculator";

import NumberInput from "../../components/inputs/NumberInput";
import OptionButton from "../../components/buttons/OptionButton";

import { Colors } from "../../theme/colors";
import { Typography } from "../../theme/typography";

const EditPersonalDetailsScreen = () => {
  const navigation = useNavigation<any>();
  const user = auth.currentUser;

  const [age, setAge] = useState("");
  const [gender, setGender] = useState<Gender>("Male");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");

  const [activity, setActivity] =
    useState<ActivityLevel>("Moderately Active");

  const [goal, setGoal] =
    useState<FitnessGoal>("Build Muscle");

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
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
          const details = data.personalDetails || {};

          setAge(
            details.age !== undefined ? String(details.age) : ""
          );

          setGender(details.gender || "Male");

          setHeight(
            details.height !== undefined
              ? String(details.height)
              : ""
          );

          setWeight(
            details.currentWeight !== undefined
              ? String(details.currentWeight)
              : ""
          );

          setActivity(
            details.activityLevel || "Moderately Active"
          );

          setGoal(details.fitnessGoal || "Build Muscle");
        }

        setIsLoading(false);
      },
      (error) => {
        console.log("Profile loading error:", error);
        setIsLoading(false);
        Alert.alert("Error", "Unable to load your personal details.");
      }
    );

    return unsubscribe;
  }, [user]);

  const handleSave = async () => {
    if (!user) {
      Alert.alert("Error", "Please login again.");
      return;
    }

    const ageNumber = Number(age);
    const heightNumber = Number(height);
    const weightNumber = Number(weight);

    if (!age || ageNumber < 18 || ageNumber > 100) {
      Alert.alert("Invalid Age", "Age must be between 18 and 100.");
      return;
    }

    if (
      !height ||
      heightNumber < 100 ||
      heightNumber > 250
    ) {
      Alert.alert(
        "Invalid Height",
        "Height must be between 100 and 250 cm."
      );
      return;
    }

    if (
      !weight ||
      weightNumber < 25 ||
      weightNumber > 300
    ) {
      Alert.alert(
        "Invalid Weight",
        "Weight must be between 25 and 300 kg."
      );
      return;
    }

    try {
      setIsSaving(true);

      const nutritionGoals = calculateNutritionGoals({
        age: ageNumber,
        height: heightNumber,
        weight: weightNumber,
        gender,
        activity,
        goal,
      });

      const userRef = doc(db, "users", user.uid);

      await setDoc(
        userRef,
        {
          personalDetails: {
            age: ageNumber,
            gender,
            height: heightNumber,
            currentWeight: weightNumber,
            activityLevel: activity,
            fitnessGoal: goal,
          },

          nutritionGoals,

          calculationMethod: "Mifflin-St Jeor",
          calculationVersion: 2,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      Alert.alert(
        "Updated Successfully",
        "Your personal details have been updated.",
        [
          {
            text: "OK",
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      console.log("Update error:", error);

      Alert.alert(
        "Update Failed",
        "Something went wrong. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView
        style={styles.loadingContainer}
        edges={["top"]}
      >
        <ActivityIndicator
          size="large"
          color={Colors.light.primary}
        />

        <Text style={styles.loadingText}>
          Loading your details...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={["top"]}
    >
      <StatusBar barStyle="dark-content" />

      <View style={styles.topBar}>
        <Pressable
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <ArrowLeft
            size={23}
            color={Colors.light.text}
            strokeWidth={2.2}
          />
        </Pressable>
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.header}>
            <Text style={styles.stepText}>
              PROFILE SETTINGS
            </Text>

            <Text style={styles.title}>
              Personal Details
            </Text>

            <Text style={styles.subtitle}>
              Keep your personal information up to date.
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>
              Basic Information
            </Text>

            <Text style={styles.inputLabel}>
              Age
            </Text>

            <NumberInput
              label=""
              value={age}
              onChangeText={setAge}
              placeholder="Enter your age"
              unit="years"
            />

            <Text style={styles.inputLabel}>
              Gender
            </Text>

            <View style={styles.optionRow}>
              {(["Male", "Female", "Other"] as Gender[]).map(
                (item) => (
                  <View
                    key={item}
                    style={styles.optionWrapper}
                  >
                    <OptionButton
                      label={item}
                      selected={gender === item}
                      onPress={() => setGender(item)}
                    />
                  </View>
                )
              )}
            </View>

            <Text style={styles.inputLabel}>
              Height
            </Text>

            <NumberInput
              label=""
              value={height}
              onChangeText={setHeight}
              placeholder="Enter your height"
              unit="cm"
            />

            <Text style={styles.inputLabel}>
              Current Weight
            </Text>

            <NumberInput
              label=""
              value={weight}
              onChangeText={setWeight}
              placeholder="Enter your weight"
              unit="kg"
            />
          </View>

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
              colors={["#5965E8", "#4A55D6"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.saveGradient}
            >
              {isSaving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.saveText}>
                  Save Changes
                </Text>
              )}
            </LinearGradient>
          </Pressable>

          <Text style={styles.footerText}>
            Your information helps FitLife calculate your
            nutrition goals accurately.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default EditPersonalDetailsScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },

  loadingContainer: {
    flex: 1,
    backgroundColor: Colors.light.background,
    justifyContent: "center",
    alignItems: "center",
  },

  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: Colors.light.textSecondary,
    fontFamily: Typography.body.fontFamily,
  },

  topBar: {
    paddingHorizontal: 22,
    paddingTop: 8,
    paddingBottom: 5,
    backgroundColor: Colors.light.background,
  },

  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: Colors.light.surface,
    borderWidth: 1,
    borderColor: "#E3DFF5",
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
    shadowColor: "#4A55D6",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 5,
  },

  keyboardContainer: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 35,
  },

  header: {
    marginBottom: 25,
  },

  stepText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2,
    color: Colors.light.primary,
    marginBottom: 9,
  },

  title: {
    fontSize: 28,
    fontWeight: "700",
    color: Colors.light.text,
    marginBottom: 7,
  },

  subtitle: {
    fontSize: 14,
    color: Colors.light.textSecondary,
    lineHeight: 21,
  },

  card: {
    backgroundColor: Colors.light.surface,
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: "#ECEBFA",
    elevation: 3,
    shadowColor: "#4A55D6",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.06,
    shadowRadius: 10,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.light.text,
    marginBottom: 22,
  },

  inputLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.light.text,
    marginBottom: 9,
    marginTop: 13,
  },

  optionRow: {
    flexDirection: "row",
    gap: 8,
  },

  optionWrapper: {
    flex: 1,
  },

  saveButton: {
    marginTop: 25,
    borderRadius: 16,
    overflow: "hidden",
    elevation: 4,
    shadowColor: "#4A55D6",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },

  saveGradient: {
    height: 54,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
  },

  saveText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },

  footerText: {
    fontSize: 12,
    color: Colors.light.textSecondary,
    textAlign: "center",
    lineHeight: 19,
    marginTop: 17,
    paddingHorizontal: 15,
  },
});
