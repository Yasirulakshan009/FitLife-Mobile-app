import React from "react";
import {
  Text,
  Pressable,
  StyleSheet,
  ViewStyle,
  StyleProp,
} from "react-native";

import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";

interface GlassButtonProps {
  title: string;
  onPress: () => void;
  variant?: "primary" | "glass";
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export default function GlassButton({
  title,
  onPress,
  variant = "primary",
  disabled = false,
  style,
}: GlassButtonProps) {
  const isPrimary = variant === "primary";

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.wrapper,
        isPrimary ? styles.primary : styles.glassBorder,
        pressed && (isPrimary ? styles.pressed : styles.glassPressed),
        disabled && styles.disabled,
        style,
      ]}
    >
      {isPrimary ? (
        <LinearGradient
          colors={["#4A55D6", "#5F7CEA"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradient}
        >
          <Text style={styles.primaryText}>{title}</Text>
        </LinearGradient>
      ) : (
        <BlurView intensity={35} tint="light" style={styles.glass}>
          <Text style={styles.glassText}>{title}</Text>
        </BlurView>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    minHeight: 54,
    borderRadius: 18,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },

  primary: {
    borderWidth: 1,
    borderColor: "#5F7CEA",
    shadowColor: "#5B6FE0",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 5,
  },

  gradient: {
    width: "100%",
    minHeight: 54,
    justifyContent: "center",
    alignItems: "center",
  },

  glassBorder: {
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.55)",
    backgroundColor: "rgba(255,255,255,0.16)",
  },

  glass: {
    width: "100%",
    minHeight: 54,
    justifyContent: "center",
    alignItems: "center",
  },

  primaryText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },

  glassText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    textShadowColor: "rgba(0,0,0,0.3)",
    textShadowOffset: {
      width: 0,
      height: 1,
    },
    textShadowRadius: 3,
  },

  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },

  disabled: {
    opacity: 0.45,
  },

  glassPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});