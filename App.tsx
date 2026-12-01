import React from "react";
import {
  NavigationContainer,
  DarkTheme,
} from "@react-navigation/native";

import RootNavigator from "./src/navigation/RootNavigator";

const FitLifeTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: "#101713",
    card: "#101713",
    border: "#101713",
  },
};

export default function App() {
  return (
    <NavigationContainer theme={FitLifeTheme}>
      <RootNavigator />
    </NavigationContainer>
  );
}