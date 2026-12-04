import React, { useEffect, useRef, useState } from "react";
import { View, Text, StyleSheet, Animated } from "react-native";
import WelcomeScreen from "./WelcomeScreen";

export default function SplashScreen() {
  const splashOpacity = useRef(new Animated.Value(1)).current;
  const welcomeOpacity = useRef(new Animated.Value(0)).current;
  const welcomeScale = useRef(new Animated.Value(1.04)).current;

  const [splashFinished, setSplashFinished] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(splashOpacity, {
          toValue: 0,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(welcomeOpacity, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(welcomeScale, {
          toValue: 1,
          duration: 1400,
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (finished) {
          setSplashFinished(true);
        }
      });
    }, 1800);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.welcome,
          {
            opacity: welcomeOpacity,
            transform: [{ scale: welcomeScale }],
          },
        ]}
      >
        <WelcomeScreen />
      </Animated.View>

      {!splashFinished && (
        <Animated.View
          style={[
            styles.splashOverlay,
            { opacity: splashOpacity },
          ]}
        >
          <View style={styles.logo}>
            <Text style={styles.fit}>Fit</Text>
            <Text style={styles.life}>Life</Text>
          </View>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#E6E8F2",
  },

  welcome: {
    flex: 1,
  },

  splashOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#E6E8F2",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },

  logo: {
    flexDirection: "row",
    alignItems: "center",
  },

  fit: {
    color: "#4A55D6",
    fontSize: 58,
    fontWeight: "800",
  },

  life: {
    color: "#5F7CEA",
    fontSize: 58,
    fontWeight: "800",
  },
});