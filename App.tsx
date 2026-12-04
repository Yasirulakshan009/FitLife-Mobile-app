import React from "react";
import {
  NavigationContainer,
  DefaultTheme,
} from "@react-navigation/native";

import RootNavigator from "./src/navigation/RootNavigator";

import { useFonts } from "expo-font";

import {
  Outfit_400Regular,
  Outfit_500Medium,
  Outfit_600SemiBold,
  Outfit_700Bold,
  Outfit_800ExtraBold,
} from "@expo-google-fonts/outfit";

const FitLifeTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: "#E6E8F2",
    card: "#FFFFFF",
    border: "#C5CBF5",
    primary: "#4A55D6",
    text: "#000000",
  },
};

export default function App() {
  const [fontsLoaded] = useFonts({
    Outfit_400Regular,
    Outfit_500Medium,
    Outfit_600SemiBold,
    Outfit_700Bold,
    Outfit_800ExtraBold,
  });

  if (!fontsLoaded) {
    return null;
  }

  return (
    <NavigationContainer theme={FitLifeTheme}>
      <RootNavigator />
    </NavigationContainer>
  );
}
