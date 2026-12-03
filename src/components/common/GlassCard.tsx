
import React from "react";
import {
  View,
  StyleSheet,
  ViewStyle,
  StyleProp,
} from "react-native";
import { BlurView } from "expo-blur";

import { Colors } from "../../theme/colors";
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
    borderWidth: 1,
    borderColor: Colors.light.glassBorder,
    backgroundColor: Colors.light.glass,

    shadowColor: "#6478A0",
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.10,
    shadowRadius: 15,
    elevation: 4,
  },

  glass: {
    width: "100%",
    overflow: "hidden",
  },

  content: {
    padding: Spacing.xl,
    backgroundColor: "rgba(255,255,255,0.42)",
  },
});
