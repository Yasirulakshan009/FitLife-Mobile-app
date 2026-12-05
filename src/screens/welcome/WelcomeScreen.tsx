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
import GlassButton from "../../components/buttons/GlassButton";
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
            "rgba(10, 35, 65, 0.20)",
            "rgba(3, 17, 32, 0.60)",
            "rgba(10, 35, 65, 0.82)",
          ]}
          locations={[0, 0.55, 0.80]}
          style={styles.overlay}
        >
          <View style={styles.content}>
            <Text style={styles.welcome}>WELCOME TO</Text>

            <Text style={styles.title}>
              Fit<Text style={styles.blue}>Life</Text>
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
                <Text style={styles.loginBlue}>Login</Text>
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
    backgroundColor: "#E6E8F2",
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
    color: "#C5C9F5",
    fontSize: 12,
    letterSpacing: 3,
    fontWeight: "700",
  },

  title: {
    ...Typography.display,
    color: "#FFFFFF",
    marginTop: 5,
  },

  blue: {
    color: "#5F7CEA",
  },

  tagline: {
    ...Typography.subtitle,
    color: "#FFFFFF",
    lineHeight: 32,
    marginTop: 12,
  },

  description: {
    ...Typography.body,
    color: "#E6E8F2",
    lineHeight: 22,
    marginTop: 12,
  },

  buttons: {
    gap: 14,
    marginTop: 28,
  },

  login: {
    color: "#E0E2F5",
    textAlign: "center",
    marginTop: 22,
    fontSize: 14,
  },

  loginBlue: {
    color: "#5F7CEA",
    fontWeight: "700",
  },
});