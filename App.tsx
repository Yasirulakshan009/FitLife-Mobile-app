
import React, { useEffect, useState } from "react";

import {
  NavigationContainer,
  DefaultTheme,
} from "@react-navigation/native";

import RootNavigator from "./src/navigation/RootNavigator";

import AppLoadingScreen from "./src/components/common/AppLoadingScreen";

import { useFonts } from "expo-font";

import {
  Outfit_400Regular,
  Outfit_500Medium,
  Outfit_600SemiBold,
  Outfit_700Bold,
  Outfit_800ExtraBold,
} from "@expo-google-fonts/outfit";

import { preloadImages } from "./src/utils/preloadImages";
import { Provider } from "react-redux";
import { store } from "./src/store/store";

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

  const [imagesLoaded, setImagesLoaded] = useState(false);

  useEffect(() => {
    let isMounted = true;

    preloadImages()
      .then(() => {
        if (isMounted) {
          setImagesLoaded(true);
        }
      })
      .catch((error) => {
        console.warn("Image preload error:", error);

        if (isMounted) {
          setImagesLoaded(true);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  if (!fontsLoaded || !imagesLoaded) {
    return <AppLoadingScreen />;
  }

  return (
    <Provider store={store}>
      <NavigationContainer theme={FitLifeTheme}>
        <RootNavigator />
      </NavigationContainer>
    </Provider>
  );
}
