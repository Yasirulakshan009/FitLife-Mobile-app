
import React from "react";
import {
  View,
  StyleSheet,
  ViewStyle,
  StyleProp,
} from "react-native";
import { BlurView } from "expo-blur";

interface GlassCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  intensity?: number;
}

export default function GlassCard({
  children,
  style,
  intensity = 45,
}: GlassCardProps) {
  return (
    <View style={[styles.wrapper, style]}>
      <BlurView
        intensity={intensity}
        tint="dark"
        style={styles.glass}
      >
        <View style={styles.content}>
          {children}
        </View>
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: 24,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(190, 255, 209, 0.2)",
    backgroundColor: "rgba(8,20,13,0.20)",
  },

  glass: {
    width: "100%",
    overflow: "hidden",
  },

  content: {
    padding: 20,
    backgroundColor: "rgba(8,20,13,0.12)",
  },
});
