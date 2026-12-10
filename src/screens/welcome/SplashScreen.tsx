
import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  ActivityIndicator,
} from "react-native";

export default function SplashScreen() {
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(logoScale, {
        toValue: 1,
        friction: 6,
        useNativeDriver: true,
      }),
    ]).start();
  }, [logoOpacity, logoScale]);

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.logo,
          {
            opacity: logoOpacity,
            transform: [{ scale: logoScale }],
          },
        ]}
      >
        <Text style={styles.fit}>Fit</Text>
        <Text style={styles.life}>Life</Text>
      </Animated.View>

      <ActivityIndicator
        size="small"
        color="#4A55D6"
        style={styles.loader}
      />

      <Text style={styles.loadingText}>
        Preparing your journey...
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#E6E8F2",
    justifyContent: "center",
    alignItems: "center",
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

  loader: {
    marginTop: 35,
  },

  loadingText: {
    color: "#526B89",
    fontSize: 14,
    marginTop: 12,
    fontWeight: "500",
  },
});
