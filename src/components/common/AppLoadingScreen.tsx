import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
} from "react-native";

export default function AppLoadingScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.logo}>
        <Text style={styles.fit}>Fit</Text>
        <Text style={styles.life}>Life</Text>
      </View>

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
