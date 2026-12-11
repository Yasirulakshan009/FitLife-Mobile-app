import React, { useEffect, useState } from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useDispatch, useSelector } from "react-redux";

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

import type { AppDispatch, RootState } from "../store/store";

import { setUser, setAuthLoading, logout } from "../store/slices/authSlice";
import { setUserProfile, clearUserProfile } from "../store/slices/userSlice";
import { resetDailyNutrition } from "../store/slices/nutritionSlice";

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  const dispatch = useDispatch<AppDispatch>();

  const isCheckingAuth = useSelector(
    (state: RootState) => state.auth.isCheckingAuth
  );

  const isLoggedIn = useSelector((state: RootState) => state.auth.isLoggedIn);

  const [onboardingCompleted, setOnboardingCompleted] = useState(false);

  useEffect(() => {
    let profileUnsubscribe: (() => void) | undefined;

    const authUnsubscribe = onAuthStateChanged(auth, (user) => {
      if (profileUnsubscribe) {
        profileUnsubscribe();
        profileUnsubscribe = undefined;
      }

      dispatch(setAuthLoading(true));

      if (!user) {
        dispatch(logout());
        dispatch(clearUserProfile());
        dispatch(resetDailyNutrition());

        setOnboardingCompleted(false);
        return;
      }

      dispatch(
        setUser({
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          photoURL: user.photoURL,
        })
      );

      profileUnsubscribe = onSnapshot(
        doc(db, "users", user.uid),

        (snapshot) => {
          if (auth.currentUser?.uid !== user.uid) return;

          if (!snapshot.exists()) {
            setOnboardingCompleted(false);
            dispatch(clearUserProfile());
            dispatch(setAuthLoading(false));
            return;
          }

          const data = snapshot.data();

          const personal = data.personalDetails;
          const goals = data.nutritionGoals;

          const completed = data.onboardingCompleted === true;

          setOnboardingCompleted(completed);

          if (personal && goals) {
            dispatch(
              setUserProfile({
                personalDetails: {
                  age: Number(personal.age) || 0,
                  height: Number(personal.height) || 0,
                  currentWeight: Number(personal.currentWeight) || 0,
                  targetWeight: Number(personal.targetWeight) || 0,
                  gender:
                    personal.gender === "Female"
                      ? "Female"
                      : personal.gender === "Other"
                      ? "Other"
                      : "Male",
                },

                nutritionGoals: {
                  dailyCalories: Number(goals.dailyCalories) || 0,
                  protein: Number(goals.protein) || 0,
                  carbs: Number(goals.carbs) || 0,
                  fat: Number(goals.fat) || 0,
                  dailyWater: Number(goals.dailyWater) || 0,
                },
              })
            );
          } else {
            dispatch(clearUserProfile());
          }

          dispatch(setAuthLoading(false));
        },

        (error) => {
          console.log("Profile listener error:", error);

          if (auth.currentUser?.uid !== user.uid) return;

          setOnboardingCompleted(false);
          dispatch(clearUserProfile());
          dispatch(setAuthLoading(false));
        }
      );
    });

    return () => {
      authUnsubscribe();

      if (profileUnsubscribe) {
        profileUnsubscribe();
      }
    };
  }, [dispatch]);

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
