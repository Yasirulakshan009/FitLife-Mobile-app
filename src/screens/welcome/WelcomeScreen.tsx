import React from "react";
import {
  View,
  Text,
  ImageBackground,
  StyleSheet,
  StatusBar,
  Pressable,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import GlassButton from "../../components/common/GlassButton";
import { Typography } from "../../theme/typography";
import { useNavigation } from "@react-navigation/native";

export default function WelcomeScreen() {

  const navigation = useNavigation<any>();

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
      "rgba(0, 0, 0, 0.20)",
      "rgba(8, 20, 13, 0.40)",
      "#101713",
    ]}
    locations={[0, 0.55, 0.80]}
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
              onPress={() => navigation.navigate("Register")}
            />

            <GlassButton
              title="Explore App"
              variant="glass"
              onPress={() =>
                navigation.reset({
                  index: 0,
                  routes: [{ name: "Main" }],
                })
              }
            />
            </View>

            <Pressable onPress={() => navigation.navigate("Login")}>
              <Text style={styles.login}>
                Already have an account?{" "}
                <Text style={styles.loginGreen}>Login</Text>
              </Text>
            </Pressable>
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
    paddingHorizontal: 30,
    paddingBottom: 50,
  },
  welcome: {
    color: "#A0ADA3",
    fontSize: 12,
    letterSpacing: 3,
    fontWeight: "700",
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
    fontSize: 14,
  },
  loginGreen: {
    color: "#4ADE80",
    fontWeight: "700",
  },
});
