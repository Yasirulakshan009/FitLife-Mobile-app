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
import { ArrowLeft, Check, Activity } from "lucide-react-native";
import { useNavigation } from "@react-navigation/native";

import { doc, onSnapshot, setDoc, serverTimestamp } from "firebase/firestore";

import { auth, db } from "../../services/firebase/firebaseConfig";

import {
  calculateNutritionGoals,
  ActivityLevel,
  Gender,
  FitnessGoal,
} from "../../utils/nutritionCalculator";

import { Colors } from "../../theme/colors";

const PRIMARY = "#4A55D6";
const TEXT_DARK = "#20233A";
const TEXT_MUTED = "#8A8FA5";

const activityOptions: {
  value: ActivityLevel;
  title: string;
  description: string;
  example: string;
  factor: string;
}[] = [
  {
    value: "Sedentary",
    title: "Sedentary",
    description: "Little or no physical activity.",
    example: "Mostly sitting, office work or studying.",
    factor: "1.2x",
  },
  {
    value: "Lightly Active",
    title: "Lightly Active",
    description: "Light exercise or physical activity.",
    example: "Walking or light workouts 1–3 days a week.",
    factor: "1.375x",
  },
  {
    value: "Moderately Active",
    title: "Moderately Active",
    description: "Moderate exercise and regular movement.",
    example: "Gym or sports around 3–5 days a week.",
    factor: "1.55x",
  },
  {
    value: "Very Active",
    title: "Very Active",
    description: "Hard exercise and an active daily routine.",
    example: "Intense workouts around 6–7 days a week.",
    factor: "1.725x",
  },
  {
    value: "Extremely Active",
    title: "Extremely Active",
    description: "Very intense training or physically demanding work.",
    example: "Heavy physical work or intense training.",
    factor: "1.9x",
  },
];

export default function EditActivityLevelScreen() {
  const navigation = useNavigation<any>();
  const user = auth.currentUser;

  const [selectedActivity, setSelectedActivity] =
    useState<ActivityLevel>("Moderately Active");

  const [personalDetails, setPersonalDetails] = useState<any>(null);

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

          setPersonalDetails(details);

          setSelectedActivity(details.activityLevel || "Moderately Active");
        }

        setIsLoading(false);
      },
      (error) => {
        console.log("Activity loading error:", error);
        setIsLoading(false);

        Alert.alert("Error", "Unable to load your activity level.");
      }
    );

    return unsubscribe;
  }, [user]);

  const handleSave = async () => {
    if (!user) {
      Alert.alert("Error", "Please login again.");
      return;
    }

    if (!personalDetails) {
      Alert.alert(
        "Missing Details",
        "Your personal details could not be found."
      );
      return;
    }

    const age = Number(personalDetails.age);
    const height = Number(personalDetails.height);
    const weight = Number(personalDetails.currentWeight);

    const gender = personalDetails.gender as Gender;
    const goal = personalDetails.fitnessGoal as FitnessGoal;

    if (!age || !height || !weight || !gender || !goal) {
      Alert.alert(
        "Incomplete Profile",
        "Please complete your personal details and goal settings first."
      );
      return;
    }

    try {
      setIsSaving(true);

      const nutritionGoals = calculateNutritionGoals({
        age,
        height,
        weight,
        gender,
        activity: selectedActivity,
        goal,
      });

      const userRef = doc(db, "users", user.uid);

      await setDoc(
        userRef,
        {
          personalDetails: {
            activityLevel: selectedActivity,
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
        "Your activity level and nutrition goals have been updated.",
        [
          {
            text: "OK",
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      console.log("Activity update error:", error);

      Alert.alert("Update Failed", "Something went wrong. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <StatusBar barStyle="dark-content" />

        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={PRIMARY} />
          <Text style={styles.loadingText}>Loading activity level...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.topBar}>
        <Pressable
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <ArrowLeft size={23} color={TEXT_DARK} strokeWidth={2.2} />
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
            <Text style={styles.stepText}>PROFILE SETTINGS</Text>

            <Text style={styles.title}>Activity Level</Text>

            <Text style={styles.subtitle}>
              Select your daily activity level to calculate your nutrition
              requirements accurately.
            </Text>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>Why is this important?</Text>

            <Text style={styles.infoDescription}>
              Your activity level helps FitLife estimate how much energy your
              body uses every day. This affects your daily calorie, protein and
              water goals.
            </Text>
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Choose Your Activity</Text>

            <Text style={styles.sectionSubtitle}>
              Select the option that best describes your routine.
            </Text>
          </View>

          <View style={styles.optionsContainer}>
            {activityOptions.map((item) => {
              const isSelected = selectedActivity === item.value;

              return (
                <Pressable
                  key={item.value}
                  onPress={() => setSelectedActivity(item.value)}
                  style={[
                    styles.activityCard,
                    isSelected && styles.selectedCard,
                  ]}
                >
                  <View style={styles.cardTopRow}>
                    <View style={styles.activityTextContainer}>
                      <Text
                        style={[
                          styles.activityTitle,
                          isSelected && styles.selectedText,
                        ]}
                      >
                        {item.title}
                      </Text>

                      <Text style={styles.factorText}>
                        Activity factor: {item.factor}
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.radioCircle,
                        isSelected && styles.radioSelected,
                      ]}
                    >
                      {isSelected && (
                        <Check size={15} color="#FFFFFF" strokeWidth={3} />
                      )}
                    </View>
                  </View>

                  <Text style={styles.activityDescription}>
                    {item.description}
                  </Text>

                  <Text style={styles.exampleText}>{item.example}</Text>
                </Pressable>
              );
            })}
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
                <Text style={styles.saveText}>Save Changes</Text>
              )}
            </LinearGradient>
          </Pressable>

          <Text style={styles.footerText}>
            Your nutrition goals will be automatically recalculated when you
            update your activity level.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },

  keyboardContainer: {
    flex: 1,
  },

  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: TEXT_MUTED,
    fontFamily: "Outfit_500Medium",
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
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E3DFF5",
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
    shadowColor: PRIMARY,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 5,
  },

  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 40,
  },

  header: {
    marginBottom: 22,
  },

  stepText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2,
    color: PRIMARY,
    marginBottom: 9,
    fontFamily: "Outfit_700Bold",
  },

  title: {
    fontSize: 28,
    fontWeight: "700",
    color: TEXT_DARK,
    marginBottom: 7,
    fontFamily: "Outfit_700Bold",
  },

  subtitle: {
    fontSize: 14,
    color: TEXT_MUTED,
    lineHeight: 21,
    fontFamily: "Outfit_400Regular",
  },

  infoCard: {
    backgroundColor: "#EEF0FF",
    borderRadius: 18,
    padding: 17,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: "#DDE1FF",
  },

  infoTitle: {
    fontSize: 15,
    fontFamily: "Outfit_700Bold",
    color: PRIMARY,
    marginBottom: 7,
  },

  infoDescription: {
    fontSize: 13,
    lineHeight: 20,
    color: "#626B91",
    fontFamily: "Outfit_400Regular",
  },

  sectionHeader: {
    marginBottom: 15,
  },

  sectionTitle: {
    fontSize: 18,
    fontFamily: "Outfit_700Bold",
    color: TEXT_DARK,
    marginBottom: 5,
  },

  sectionSubtitle: {
    fontSize: 12,
    color: TEXT_MUTED,
    fontFamily: "Outfit_400Regular",
  },

  optionsContainer: {
    gap: 12,
  },

  activityCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 17,
    borderWidth: 1.3,
    borderColor: "#ECEBFA",
    elevation: 2,
    shadowColor: "#66709A",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.06,
    shadowRadius: 7,
  },

  selectedCard: {
    borderColor: PRIMARY,
    backgroundColor: "#F6F6FF",
    borderWidth: 1.8,
    shadowColor: PRIMARY,
    shadowOpacity: 0.12,
    elevation: 4,
  },

  cardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  activityTextContainer: {
    flex: 1,
  },

  activityTitle: {
    fontSize: 16,
    fontFamily: "Outfit_700Bold",
    color: TEXT_DARK,
  },

  selectedText: {
    color: PRIMARY,
  },

  factorText: {
    fontSize: 11,
    color: PRIMARY,
    fontFamily: "Outfit_600SemiBold",
    marginTop: 3,
  },

  radioCircle: {
    width: 23,
    height: 23,
    borderRadius: 12,
    borderWidth: 1.7,
    borderColor: "#C8CBE0",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 12,
  },

  radioSelected: {
    backgroundColor: PRIMARY,
    borderColor: PRIMARY,
  },

  activityDescription: {
    fontSize: 13,
    color: "#62677E",
    marginTop: 12,
    lineHeight: 19,
    fontFamily: "Outfit_500Medium",
  },

  exampleText: {
    fontSize: 12,
    color: TEXT_MUTED,
    marginTop: 5,
    lineHeight: 18,
    fontFamily: "Outfit_400Regular",
  },

  saveButton: {
    marginTop: 25,
    borderRadius: 16,
    overflow: "hidden",
    elevation: 4,
    shadowColor: PRIMARY,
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
    fontFamily: "Outfit_700Bold",
  },

  footerText: {
    fontSize: 12,
    color: TEXT_MUTED,
    textAlign: "center",
    lineHeight: 19,
    marginTop: 17,
    paddingHorizontal: 10,
    fontFamily: "Outfit_400Regular",
  },
});
