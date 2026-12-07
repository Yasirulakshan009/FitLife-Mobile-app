
import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  ActivityIndicator,
} from "react-native";

import { useNavigation } from "@react-navigation/native";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

import { auth, db } from "../../services/firebase/firebaseConfig";

export default function SplashScreen() {
  const navigation = useNavigation<any>();

  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    let isMounted = true;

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

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!isMounted) return;

      try {
        if (!user) {
          navigation.replace("Welcome");
          return;
        }

        const userRef = doc(db, "users", user.uid);
        const userSnapshot = await getDoc(userRef);

        if (!isMounted) return;

        if (
          userSnapshot.exists() &&
          userSnapshot.data().onboardingCompleted === true
        ) {
          navigation.replace("Main");
        } else {
          navigation.replace("PersonalSetup");
        }
      } catch (error) {
        console.log("Firebase profile loading error:", error);

        if (isMounted) {
          navigation.replace("Welcome");
        }
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [navigation, logoOpacity, logoScale]);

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

      <Text style={styles.loadingText}>Preparing your journey...</Text>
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
