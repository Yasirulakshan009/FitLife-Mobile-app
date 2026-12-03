
import React from "react";
import {
  NavigationContainer,
  DefaultTheme,
} from "@react-navigation/native";

import RootNavigator from "./src/navigation/RootNavigator";

const FitLifeTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: "#F1F5FF",
    card: "#FFFFFF",
    border: "#B8D9FF",
    primary: "#007AFF",
    text: "#17365D",
  },
};

export default function App() {
  return (
    <NavigationContainer theme={FitLifeTheme}>
      <RootNavigator />
    </NavigationContainer>
  );
}
