import React, { useEffect, useState } from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";

import { auth, db } from "../services/firebase/firebaseConfig";

import SplashScreen from "../screens/welcome/SplashScreen";
import WelcomeScreen from "../screens/welcome/WelcomeScreen";

import LoginScreen from "../screens/auth/LoginScreen";
import RegisterScreen from "../screens/auth/RegisterScreen";
import PersonalSetupScreen from "../screens/onboarding/PersonalSetupScreen";

import MainTabNavigator from "./MainTabNavigator";
import FoodDetailsScreen from "../screens/food-scanner/FoodDetailsScreen";

import EditPersonalDetailsScreen from "../screens/profile/EditPersonalDetailsScreen";
import EditActivityLevelScreen from "../screens/profile/EditActivityLevelScreen";
import EditGoalSettingScreen from "../screens/profile/EditGoalSettingScreen";
import ManageAccountScreen from "../screens/profile/ManageAccountScreen";

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [onboardingCompleted, setOnboardingCompleted] = useState(false);

  useEffect(() => {
    let profileUnsubscribe: (() => void) | undefined;

    const authUnsubscribe = onAuthStateChanged(auth, (user) => {
      if (profileUnsubscribe) {
        profileUnsubscribe();
        profileUnsubscribe = undefined;
      }

      setIsCheckingAuth(true);

      if (!user) {
        setIsLoggedIn(false);
        setOnboardingCompleted(false);
        setIsCheckingAuth(false);
        return;
      }

      setIsLoggedIn(true);

      profileUnsubscribe = onSnapshot(
        doc(db, "users", user.uid),
        (snapshot) => {
          if (auth.currentUser?.uid !== user.uid) return;

          const completed =
            snapshot.exists() && snapshot.data().onboardingCompleted === true;

          setOnboardingCompleted(completed);
          setIsCheckingAuth(false);
        },
        (error) => {
          console.log("Profile listener error:", error);

          if (auth.currentUser?.uid !== user.uid) return;

          setOnboardingCompleted(false);
          setIsCheckingAuth(false);
        }
      );
    });

    return () => {
      authUnsubscribe();

      if (profileUnsubscribe) {
        profileUnsubscribe();
      }
    };
  }, []);

  if (isCheckingAuth) {
    return <SplashScreen />;
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      {!isLoggedIn ? (
        <>
          <Stack.Screen name="Welcome" component={WelcomeScreen} />
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
        </>
      ) : !onboardingCompleted ? (
        <Stack.Screen name="PersonalSetup" component={PersonalSetupScreen} />
      ) : (
        <>
          <Stack.Screen name="Main" component={MainTabNavigator} />

          <Stack.Screen name="FoodDetails" component={FoodDetailsScreen} />

          <Stack.Screen
            name="EditPersonalDetails"
            component={EditPersonalDetailsScreen}
          />

          <Stack.Screen
            name="EditActivityLevel"
            component={EditActivityLevelScreen}
          />

          <Stack.Screen
            name="EditGoalSetting"
            component={EditGoalSettingScreen}
          />

          <Stack.Screen name="ManageAccount" component={ManageAccountScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}
