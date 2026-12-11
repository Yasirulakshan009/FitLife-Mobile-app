
import React, { useEffect, useState } from "react";

import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  StatusBar,
  Alert,
} from "react-native";

import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  RotateCcw,
  Ruler,
  TrendingUp,
  ChevronRight,
  Activity,
} from "lucide-react-native";

import { doc, onSnapshot } from "firebase/firestore";

import { auth, db } from "../../services/firebase/firebaseConfig";
import { Colors } from "../../theme/colors";

import AvatarViewer from "./AvatarViewer";

const PRIMARY = "#4A55D6";
const DARK = "#20233A";
const MUTED = "#858BA3";

type Gender = "Male" | "Female";
type BodyView = "Front" | "Side" | "Back";

const measurements = [
  {
    id: "biceps",
    title: "Biceps",
    subtitle: "Upper arm",
    color: "#6675E8",
  },
  {
    id: "chest",
    title: "Chest",
    subtitle: "Chest circumference",
    color: "#E58AAE",
  },
  {
    id: "waist",
    title: "Waist",
    subtitle: "Waist circumference",
    color: "#E7B85C",
  },
  {
    id: "thighs",
    title: "Thighs",
    subtitle: "Upper leg",
    color: "#8A78D8",
  },
  {
    id: "calves",
    title: "Calves",
    subtitle: "Lower leg",
    color: "#5CAFC5",
  },
  {
    id: "shoulders",
    title: "Shoulders",
    subtitle: "Shoulder width",
    color: "#E28B78",
  },
];

export default function BodyScreen() {
  const insets = useSafeAreaInsets();

  const [gender, setGender] = useState<Gender>("Male");

  const [bodyView, setBodyView] = useState<BodyView>("Front");

  const [weight, setWeight] = useState("--");
  const [height, setHeight] = useState("--");

  useEffect(() => {
    const user = auth.currentUser;

    if (!user) return;

    const unsubscribe = onSnapshot(
      doc(db, "users", user.uid),
      (snapshot) => {
        if (!snapshot.exists()) return;

        const details = snapshot.data().personalDetails ?? {};

        if (
          details.gender === "Male" ||
          details.gender === "Female"
        ) {
          setGender(details.gender);
        }

        setWeight(
          details.currentWeight != null
            ? String(details.currentWeight)
            : "--"
        );

        setHeight(
          details.height != null
            ? String(details.height)
            : "--"
        );
      },
      (error) => {
        console.log("Body profile error:", error);
      }
    );

    return unsubscribe;
  }, []);

  const showMeasurementInfo = (title: string) => {
    Alert.alert(
      title,
      "Body measurement editing and progress tracking will be added in the next step."
    );
  };

  const resetAvatar = () => {
    setBodyView("Front");
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: insets.top + 12,
          paddingBottom: 135 + insets.bottom,
        }}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>
              Body Journey
            </Text>

            <Text style={styles.headerSubtitle}>
              Track your body transformation
            </Text>
          </View>

          <View style={styles.headerIcon}>
            <Activity size={23} color={PRIMARY} />
          </View>
        </View>

        {/* GENDER SELECTOR */}
        <View style={styles.genderContainer}>
          <Pressable
            onPress={() => setGender("Male")}
            style={[
              styles.genderButton,
              gender === "Male" && styles.genderActive,
            ]}
          >
            <Text
              style={[
                styles.genderText,
                gender === "Male" && styles.genderTextActive,
              ]}
            >
              Male
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setGender("Female")}
            style={[
              styles.genderButton,
              gender === "Female" && styles.genderActive,
            ]}
          >
            <Text
              style={[
                styles.genderText,
                gender === "Female" && styles.genderTextActive,
              ]}
            >
              Female
            </Text>
          </Pressable>
        </View>

        {/* 3D AVATAR AREA */}
        <View style={styles.avatarCard}>
          <View style={styles.avatarTopRow}>
            <View>
              <Text style={styles.avatarTitle}>
                Your 3D Avatar
              </Text>

              <Text style={styles.avatarSubtitle}>
                {gender} body model
              </Text>
            </View>

            <View style={styles.modelBadge}>
              <View style={styles.statusDot} />

              <Text style={styles.modelBadgeText}>
                3D Preview
              </Text>
            </View>
          </View>

          {/* REAL 3D MODEL */}
          <View style={styles.avatarViewport}>
            <AvatarViewer
              gender={gender}
              bodyView={bodyView}
            />
          </View>

          {/* VIEW CONTROLS */}
          <View style={styles.viewControls}>
            {(["Front", "Side", "Back"] as BodyView[]).map(
              (view) => (
                <Pressable
                  key={view}
                  onPress={() => setBodyView(view)}
                  style={[
                    styles.viewButton,
                    bodyView === view &&
                      styles.viewButtonActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.viewButtonText,
                      bodyView === view &&
                        styles.viewButtonTextActive,
                    ]}
                  >
                    {view}
                  </Text>
                </Pressable>
              )
            )}

            <Pressable
              onPress={resetAvatar}
              style={styles.rotateButton}
            >
              <RotateCcw size={17} color={PRIMARY} />
            </Pressable>
          </View>
        </View>

        {/* BODY STATS */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>
              Body Overview
            </Text>

            <Text style={styles.sectionSubtitle}>
              Your current physical details
            </Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <TrendingUp size={18} color={PRIMARY} />
            </View>

            <Text style={styles.statLabel}>
              Weight
            </Text>

            <Text style={styles.statValue}>
              {weight}
              <Text style={styles.statUnit}> kg</Text>
            </Text>
          </View>

          <View style={styles.statCard}>
            <View
              style={[
                styles.statIcon,
                { backgroundColor: "#FCECF3" },
              ]}
            >
              <Ruler size={18} color="#E58AAE" />
            </View>

            <Text style={styles.statLabel}>
              Height
            </Text>

            <Text style={styles.statValue}>
              {height}
              <Text style={styles.statUnit}> cm</Text>
            </Text>
          </View>
        </View>

        {/* MEASUREMENTS */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>
              Body Measurements
            </Text>

            <Text style={styles.sectionSubtitle}>
              Track your muscle and body sizes
            </Text>
          </View>

          <View style={styles.measureIcon}>
            <Ruler size={19} color={PRIMARY} />
          </View>
        </View>

        <View style={styles.measureGrid}>
          {measurements.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => showMeasurementInfo(item.title)}
              style={({ pressed }) => [
                styles.measureCard,
                pressed && { opacity: 0.8 },
              ]}
            >
              <View
                style={[
                  styles.measureIndicator,
                  { backgroundColor: item.color },
                ]}
              />

              <View style={styles.measureContent}>
                <Text style={styles.measureTitle}>
                  {item.title}
                </Text>

                <Text style={styles.measureSubtitle}>
                  {item.subtitle}
                </Text>

                <View style={styles.measureValueRow}>
                  <Text style={styles.measureValue}>
                    --
                  </Text>

                  <Text style={styles.measureUnit}>
                    cm
                  </Text>
                </View>
              </View>

              <ChevronRight size={17} color="#A6AAC0" />
            </Pressable>
          ))}
        </View>

        {/* PROGRESS HISTORY */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>
              Body Progress
            </Text>

            <Text style={styles.sectionSubtitle}>
              Your transformation over time
            </Text>
          </View>
        </View>

        <View style={styles.progressCard}>
          <View style={styles.progressIcon}>
            <TrendingUp size={24} color={PRIMARY} />
          </View>

          <Text style={styles.progressTitle}>
            Your body journey starts here
          </Text>

          <Text style={styles.progressSubtitle}>
            Add your first body measurements to track
            changes in your physique over time.
          </Text>

          <View style={styles.progressLine}>
            <View style={styles.progressLineInner} />
          </View>

          <Text style={styles.progressFootnote}>
            Measurement history will appear here
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },

  header: {
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },

  headerTitle: {
    fontSize: 27,
    fontFamily: "Outfit_700Bold",
    color: DARK,
  },

  headerSubtitle: {
    fontSize: 13,
    fontFamily: "Outfit_400Regular",
    color: MUTED,
    marginTop: 3,
  },

  headerIcon: {
    width: 45,
    height: 45,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
    shadowColor: PRIMARY,
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },

  genderContainer: {
    flexDirection: "row",
    marginHorizontal: 20,
    backgroundColor: "#FFFFFF",
    padding: 5,
    borderRadius: 15,
    marginBottom: 18,
  },

  genderButton: {
    flex: 1,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
  },

  genderActive: {
    backgroundColor: PRIMARY,
  },

  genderText: {
    fontSize: 15,
    fontFamily: "Outfit_600SemiBold",
    color: MUTED,
  },

  genderTextActive: {
    color: "#FFFFFF",
  },

  avatarCard: {
    marginHorizontal: 20,
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 14,
    elevation: 5,
    shadowColor: "#66709A",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
  },

  avatarTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 13,
  },

  avatarTitle: {
    fontSize: 19,
    fontFamily: "Outfit_700Bold",
    color: DARK,
  },

  avatarSubtitle: {
    fontSize: 12,
    fontFamily: "Outfit_400Regular",
    color: MUTED,
    marginTop: 2,
  },

  modelBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EEF0FF",
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 5,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#5B68D8",
  },

  modelBadgeText: {
    fontSize: 10,
    fontFamily: "Outfit_600SemiBold",
    color: PRIMARY,
  },

  avatarViewport: {
    height: 365,
    borderRadius: 19,
    overflow: "hidden",
    backgroundColor: "#F1F3FF",
  },

  viewControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 14,
  },

  viewButton: {
    flex: 1,
    height: 39,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F1F2F8",
  },

  viewButtonActive: {
    backgroundColor: "#EEF0FF",
    borderWidth: 1,
    borderColor: "#BFC6FA",
  },

  viewButtonText: {
    fontSize: 13,
    fontFamily: "Outfit_600SemiBold",
    color: MUTED,
  },

  viewButtonTextActive: {
    color: PRIMARY,
  },

  rotateButton: {
    width: 39,
    height: 39,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EEF0FF",
  },

  sectionHeader: {
    marginHorizontal: 20,
    marginTop: 26,
    marginBottom: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  sectionTitle: {
    fontSize: 20,
    fontFamily: "Outfit_700Bold",
    color: DARK,
  },

  sectionSubtitle: {
    fontSize: 12,
    fontFamily: "Outfit_400Regular",
    color: MUTED,
    marginTop: 3,
  },

  statsRow: {
    flexDirection: "row",
    gap: 12,
    marginHorizontal: 20,
  },

  statCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 19,
    padding: 15,
    elevation: 3,
    shadowColor: "#66709A",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },

  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "#EEF0FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },

  statLabel: {
    fontSize: 12,
    fontFamily: "Outfit_500Medium",
    color: MUTED,
  },

  statValue: {
    fontSize: 25,
    fontFamily: "Outfit_700Bold",
    color: DARK,
    marginTop: 3,
  },

  statUnit: {
    fontSize: 12,
    fontFamily: "Outfit_500Medium",
    color: MUTED,
  },

  measureIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  measureGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: 20,
    gap: 11,
  },

  measureCard: {
    width: "48%",
    flexGrow: 1,
    flexBasis: "45%",
    minHeight: 112,
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    elevation: 3,
    shadowColor: "#66709A",
    shadowOpacity: 0.07,
    shadowRadius: 7,
    shadowOffset: { width: 0, height: 3 },
  },

  measureIndicator: {
    width: 4,
    height: 65,
    borderRadius: 5,
    marginRight: 10,
  },

  measureContent: {
    flex: 1,
  },

  measureTitle: {
    fontSize: 15,
    fontFamily: "Outfit_700Bold",
    color: DARK,
  },

  measureSubtitle: {
    fontSize: 9,
    fontFamily: "Outfit_400Regular",
    color: MUTED,
    marginTop: 2,
  },

  measureValueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    marginTop: 7,
    gap: 3,
  },

  measureValue: {
    fontSize: 21,
    fontFamily: "Outfit_700Bold",
    color: DARK,
  },

  measureUnit: {
    fontSize: 11,
    fontFamily: "Outfit_500Medium",
    color: MUTED,
  },

  progressCard: {
    marginHorizontal: 20,
    backgroundColor: "#FFFFFF",
    borderRadius: 21,
    padding: 19,
    alignItems: "center",
    elevation: 3,
    shadowColor: "#66709A",
    shadowOpacity: 0.08,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 3 },
  },

  progressIcon: {
    width: 53,
    height: 53,
    borderRadius: 18,
    backgroundColor: "#EEF0FF",
    alignItems: "center",
    justifyContent: "center",
  },

  progressTitle: {
    fontSize: 16,
    fontFamily: "Outfit_700Bold",
    color: DARK,
    marginTop: 12,
    textAlign: "center",
  },

  progressSubtitle: {
    fontSize: 12,
    fontFamily: "Outfit_400Regular",
    color: MUTED,
    textAlign: "center",
    lineHeight: 19,
    marginTop: 6,
  },

  progressLine: {
    width: "100%",
    height: 7,
    backgroundColor: "#EEF0FF",
    borderRadius: 10,
    marginTop: 18,
    overflow: "hidden",
  },

  progressLineInner: {
    width: "8%",
    height: "100%",
    borderRadius: 10,
    backgroundColor: PRIMARY,
  },

  progressFootnote: {
    fontSize: 11,
    fontFamily: "Outfit_500Medium",
    color: MUTED,
    marginTop: 10,
  },
});
