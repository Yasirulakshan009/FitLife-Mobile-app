import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
} from "react-native";

import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";

import { auth, db } from "../services/firebase/firebaseConfig";

import SplashScreen from "../screens/welcome/SplashScreen";
import LoginScreen from "../screens/auth/LoginScreen";
import RegisterScreen from "../screens/auth/RegisterScreen";
import PersonalSetupScreen from "../screens/onboarding/PersonalSetupScreen";
import MainTabNavigator from "./MainTabNavigator";

const Stack = createNativeStackNavigator();

type AppStatus = "loading" | "signedOut" | "setup" | "ready" | "error";

export default function RootNavigator() {
  const [status, setStatus] = useState<AppStatus>("loading");

  useEffect(() => {
    let unsubscribeProfile: (() => void) | undefined;

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (unsubscribeProfile) {
        unsubscribeProfile();
        unsubscribeProfile = undefined;
      }

      if (!user) {
        setStatus("signedOut");
        return;
      }

      setStatus("loading");

      const userRef = doc(db, "users", user.uid);

      unsubscribeProfile = onSnapshot(
        userRef,
        (snapshot) => {
          if (
            snapshot.exists() &&
            snapshot.data().onboardingCompleted === true
          ) {
            setStatus("ready");
          } else {
            setStatus("setup");
          }
        },
        (error) => {
          console.log("Profile loading error:", error);
          setStatus("error");
        }
      );
    });

    return () => {
      unsubscribeAuth();
      unsubscribeProfile?.();
    };
  }, []);

  if (status === "loading") {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading FitLife...</Text>
      </View>
    );
  }

  if (status === "error") {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.errorText}>
          Unable to load your profile. Please check your internet connection
          and restart the app.
        </Text>
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {status === "signedOut" ? (
        <>
          <Stack.Screen name="Splash" component={SplashScreen} />
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
        </>
      ) : status === "setup" ? (
        <Stack.Screen
          name="PersonalSetup"
          component={PersonalSetupScreen}
        />
      ) : (
        <Stack.Screen name="Main" component={MainTabNavigator} />
      )}
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: "#F1F5FF",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  loadingText: {
    color: "#17365D",
    fontSize: 15,
    marginTop: 14,
    fontWeight: "600",
  },
  errorText: {
    color: "#17365D",
    fontSize: 15,
    textAlign: "center",
    lineHeight: 23,
  },
});