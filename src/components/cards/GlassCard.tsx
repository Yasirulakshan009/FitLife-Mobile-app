
import React from "react";
import {
  View,
  StyleSheet,
  ViewStyle,
  StyleProp,
} from "react-native";
import { BlurView } from "expo-blur";

import { Spacing, Radius } from "../../theme/spacing";

interface GlassCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  intensity?: number;
}

export default function GlassCard({
  children,
  style,
  intensity = 10,
}: GlassCardProps) {
  return (
    <View style={[styles.wrapper, style]}>
      <BlurView
        intensity={intensity}
        tint="light"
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
    borderRadius: Radius.large,
    overflow: "hidden",

    backgroundColor: "rgba(255,255,255,0.78)",

    borderWidth: 1.2,
    borderColor: "rgba(255,255,255,0.95)",

    shadowColor: "#6574C8",
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3,
  },

  glass: {
    width: "100%",
    overflow: "hidden",
  },

  content: {
    padding: Spacing.xl,
    backgroundColor: "rgba(255,255,255,0.35)",
  },
});
