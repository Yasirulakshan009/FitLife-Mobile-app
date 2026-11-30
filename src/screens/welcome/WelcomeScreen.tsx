
import React from "react";
import {
  View,
  Text,
  ImageBackground,
  StyleSheet,
  StatusBar,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import GlassButton from "../../components/common/GlassButton";
import { Typography } from "../../theme/typography";

export default function WelcomeScreen() {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ImageBackground
        source={require("../../assets/images/welcome-bg.png")}
        style={styles.background}
        resizeMode="cover"
      >
        <LinearGradient
    colors={[
      "rgba(0, 0, 0, 0.25)",
      "rgba(8, 20, 13, 0.40)",
      "#101713",
    ]}
    locations={[0, 0.55, 1]}
    style={styles.overlay}
  >
          <View style={styles.content}>
            <Text style={styles.welcome}>WELCOME TO</Text>

            <Text style={styles.title}>
              Fit<Text style={styles.green}>Life</Text>
            </Text>

            <Text style={styles.tagline}>
              Your Body. Your Nutrition.{"\n"}
              Your Progress.
            </Text>

            <Text style={styles.description}>
              Take control of your nutrition, understand
              your body and track your progress.
            </Text>

            <View style={styles.buttons}>
              <GlassButton
                title="Get Started"
                onPress={() => {}}
              />

              <GlassButton
                title="Explore App"
                variant="glass"
                onPress={() => {}}
              />
            </View>

            <Text style={styles.login}>
              Already have an account?{" "}
              <Text style={styles.loginGreen}>Login</Text>
            </Text>
          </View>
        </LinearGradient>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#101713",
  },
  background: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  content: {
    paddingHorizontal: 28,
    paddingBottom: 40,
  },
  welcome: {
    color: "#A0ADA3",
    fontSize: 12,
    letterSpacing: 3,
    fontWeight: "600",
  },
  title: {
    ...Typography.display,
    color: "#FFFFFF",
    marginTop: 5,
  },
  green: {
    color: "#4ADE80",
  },
  tagline: {
    ...Typography.subtitle,
    color: "#FFFFFF",
    lineHeight: 32,
    marginTop: 12,
  },
  description: {
    ...Typography.body,
    color: "#B5C0B8",
    lineHeight: 22,
    marginTop: 12,
  },
  buttons: {
    gap: 14,
    marginTop: 28,
  },
  login: {
    color: "#A0ADA3",
    textAlign: "center",
    marginTop: 22,
    fontSize: 13,
  },
  loginGreen: {
    color: "#4ADE80",
    fontWeight: "700",
  },
});
