import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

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
  return (
    <Stack.Navigator
      initialRouteName="Splash"
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="PersonalSetup" component={PersonalSetupScreen} />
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
      <Stack.Screen name="EditGoalSetting" component={EditGoalSettingScreen} />
      <Stack.Screen name="ManageAccount" component={ManageAccountScreen} />
    </Stack.Navigator>
  );
}
