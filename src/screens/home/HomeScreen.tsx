
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  Pressable,
  ImageBackground,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";

import {
  ScanLine,
  Sparkles,
  Utensils,
  PersonStanding,
  ChartNoAxesColumnIncreasing,
  UserRound,
  ChevronRight,
} from "lucide-react-native";

import GlassCard from "../../components/common/GlassCard";
import { auth } from "../../services/firebase/firebaseConfig";

const GREEN = "#4ADE80";

export default function HomeScreen() {
  const userName = auth.currentUser?.displayName || "User";

  const getGreeting = () => {
    const hour = new Date().getHours();

    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  const quickActions = [
    {
      icon: ScanLine,
      title: "Food Scanner",
      subtitle: "Scan your meals",
    },
    {
      icon: Sparkles,
      title: "AI Meal Ideas",
      subtitle: "Discover healthy meals",
    },
    {
      icon: Utensils,
      title: "Food Diary",
      subtitle: "Manage your meals",
    },
    {
      icon: PersonStanding,
      title: "3D Body Avatar",
      subtitle: "Explore your body",
    },
  ];

  return (
    <ImageBackground
      source={require("../../assets/images/home-bg.png")}
      style={styles.container}
      resizeMode="cover"
    >
      <StatusBar barStyle="light-content" />

      <LinearGradient
        colors={[
          "rgba(3,10,6,0.58)",
          "rgba(3,12,7,0.68)",
          "rgba(3,10,6,0.86)",
        ]}
        locations={[0, 0.48, 1]}
        style={styles.overlay}
        pointerEvents="none"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>
              {getGreeting()}
            </Text>

            <Text style={styles.userName}>
              {userName}
            </Text>

            <Text style={styles.headerSubtitle}>
              Let's take care of your body today.
            </Text>
          </View>

          <Pressable style={styles.profileButton}>
            <UserRound size={23} color={GREEN} />
          </Pressable>
        </View>

        <GlassCard style={styles.nutritionCard} intensity={55}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>
              Daily Nutrition
            </Text>

            <View style={styles.todayBadge}>
              <Text style={styles.todayLabel}>
                TODAY
              </Text>
            </View>
          </View>

          <Text style={styles.calorieTitle}>
            Your Daily Goal
          </Text>

          <Text style={styles.calorieValue}>
            Not set yet
          </Text>

          <Text style={styles.calorieSubtitle}>
            Complete your personal setup to calculate your calorie goal.
          </Text>

          <View style={styles.progressBackground}>
            <View style={styles.progressFill} />
          </View>

          <View style={styles.macroContainer}>
            <View>
              <Text style={styles.macroValue}>--</Text>
              <Text style={styles.macroLabel}>Protein</Text>
            </View>

            <View>
              <Text style={styles.macroValue}>--</Text>
              <Text style={styles.macroLabel}>Carbs</Text>
            </View>

            <View>
              <Text style={styles.macroValue}>--</Text>
              <Text style={styles.macroLabel}>Fat</Text>
            </View>
          </View>
        </GlassCard>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Quick Actions
          </Text>

          <Text style={styles.sectionSubtitle}>
            Explore FitLife
          </Text>
        </View>

        <View style={styles.actionGrid}>
          {quickActions.map((item, index) => {
            const Icon = item.icon;

            return (
              <Pressable
                key={index}
                style={({ pressed }) => [
                  styles.actionCard,
                  pressed && styles.pressed,
                ]}
                onPress={() => {}}
              >
                <GlassCard
                  style={styles.actionGlass}
                  intensity={50}
                >
                  <View style={styles.actionIconContainer}>
                    <Icon size={23} color={GREEN} />
                  </View>

                  <Text style={styles.actionTitle}>
                    {item.title}
                  </Text>

                  <Text style={styles.actionSubtitle}>
                    {item.subtitle}
                  </Text>
                </GlassCard>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Body Progress
          </Text>
        </View>

        <Pressable onPress={() => {}}>
          <GlassCard
            style={styles.progressCard}
            intensity={50}
          >
            <View style={styles.bodyProgressContent}>
              <View style={styles.bodyIconContainer}>
                <ChartNoAxesColumnIncreasing
                  size={25}
                  color={GREEN}
                />
              </View>

              <View style={styles.bodyTextContainer}>
                <Text style={styles.bodyTitle}>
                  Your Body Journey
                </Text>

                <Text style={styles.bodySubtitle}>
                  Track your weekly measurements and body changes.
                </Text>
              </View>

              <ChevronRight size={23} color={GREEN} />
            </View>
          </GlassCard>
        </Pressable>

        <View style={{ height: 25 }} />
      </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#07110B",
  },

  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },

  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 55,
    paddingBottom: 100,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 28,
    marginTop: 10,
  },

  greeting: {
    color: "rgba(230,245,235,0.90)",
    fontSize: 14,
    fontWeight: "500",
  },

  userName: {
    color: "#FFFFFF",
    fontSize: 29,
    fontWeight: "800",
    marginTop: 5,
  },

  headerSubtitle: {
    color: "rgba(220, 235, 225, 0.70)",
    fontSize: 13,
    marginTop: 6,
  },

  profileButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(8,30,17,0.48)",
    borderWidth: 1,
    borderColor: "rgba(74,222,128,0.25)",
    alignItems: "center",
    justifyContent: "center",
  },

  nutritionCard: {
    marginBottom: 32,
  },

  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  cardTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
  },

  todayBadge: {
    backgroundColor: "rgba(74,222,128,0.12)",
    borderWidth: 1,
    borderColor: "rgba(74,222,128,0.18)",
    borderRadius: 20,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },

  todayLabel: {
    color: GREEN,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
  },

  calorieTitle: {
    color: "rgba(230,245,235,0.70)",
    fontSize: 13,
    marginTop: 24,
  },

  calorieValue: {
    color: GREEN,
    fontSize: 25,
    fontWeight: "800",
    marginTop: 5,
  },

  calorieSubtitle: {
    color: "rgba(220,235,225,0.70)",
    fontSize: 12,
    lineHeight: 19,
    marginTop: 5,
  },

  progressBackground: {
    height: 7,
    backgroundColor: "rgba(255,255,255,0.09)",
    borderRadius: 10,
    marginTop: 20,
    overflow: "hidden",
  },

  progressFill: {
    width: "0%",
    height: 7,
    backgroundColor: GREEN,
    borderRadius: 10,
  },

  macroContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 22,
  },

  macroValue: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
  },

  macroLabel: {
    color: "rgba(220,235,225,0.90)",
    fontSize: 13,
    marginTop: 5,
  },

  sectionHeader: {
    marginBottom: 16,
  },

  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
  },

  sectionSubtitle: {
    color: "rgba(220,235,225,0.70)",
    fontSize: 13,
    marginTop: 5,
  },

  actionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 14,
    marginBottom: 32,
  },

  actionCard: {
    width: "48%",
    borderRadius: 20,
  },

  actionGlass: {
    minHeight: 110,
    justifyContent: "center",
  },

  actionIconContainer: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: "rgba(74,222,128,0.10)",
    borderWidth: 1,
    borderColor: "rgba(74,222,128,0.20)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 13,
  },

  actionTitle: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },

  actionSubtitle: {
    color: "rgba(220,235,225,0.70)",
    fontSize: 12,
    marginTop: 6,
  },

  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },

  progressCard: {
    marginBottom: 10,
  },

  bodyProgressContent: {
    flexDirection: "row",
    alignItems: "center",
  },

  bodyIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: "rgba(74,222,128,0.10)",
    borderWidth: 1,
    borderColor: "rgba(74,222,128,0.20)",
    alignItems: "center",
    justifyContent: "center",
  },

  bodyTextContainer: {
    flex: 1,
    marginLeft: 13,
  },

  bodyTitle: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },

  bodySubtitle: {
    color: "rgba(220,235,225,0.70)",
    fontSize: 12,
    lineHeight: 17,
    marginTop: 5,
  },
});
