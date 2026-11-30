
import React from "react";
import { Text, Pressable, StyleSheet, ViewStyle, StyleProp } from "react-native";
import { BlurView } from "expo-blur";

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
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      {isPrimary ? (
        <Text style={styles.primaryText}>{title}</Text>
      ) : (
        <BlurView intensity={30} tint="dark" style={styles.glass}>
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
    backgroundColor: "#22C55E",
  },

  glassBorder: {
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    backgroundColor: "rgba(255,255,255,0.07)",
  },

  glass: {
    width: "100%",
    minHeight: 54,
    justifyContent: "center",
    alignItems: "center",
  },

  primaryText: {
    color: "#071A0D",
    fontSize: 16,
    fontWeight: "700",
  },

  glassText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },

  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.98 }],
  },

  disabled: {
    opacity: 0.45,
  },
});
