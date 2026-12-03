
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ViewStyle,
  StyleProp,
  KeyboardTypeOptions,
  Pressable,
} from "react-native";

import { BlurView } from "expo-blur";

import { Colors } from "../../theme/colors";
import { Spacing, Radius } from "../../theme/spacing";
import { Typography } from "../../theme/typography";

interface GlassInputProps {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
  style?: StyleProp<ViewStyle>;
}

export default function GlassInput({
  label,
  placeholder,
  value,
  onChangeText,
  secureTextEntry = false,
  keyboardType = "default",
  style,
}: GlassInputProps) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  return (
    <View style={[styles.container, style]}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.inputWrapper}>
        <BlurView intensity={35} tint="light" style={styles.blur}>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              placeholder={placeholder}
              placeholderTextColor="#8295AB"
              value={value}
              onChangeText={onChangeText}
              secureTextEntry={
                secureTextEntry && !isPasswordVisible
              }
              keyboardType={keyboardType}
              autoCapitalize="none"
            />

            {secureTextEntry && (
              <Pressable
                onPress={() =>
                  setIsPasswordVisible(!isPasswordVisible)
                }
                style={styles.toggleButton}
              >
                <Text style={styles.toggleText}>
                  {isPasswordVisible ? "Hide" : "Show"}
                </Text>
              </Pressable>
            )}
          </View>
        </BlurView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    gap: Spacing.sm,
  },

  label: {
    ...Typography.body,
    color: Colors.light.text,
    fontWeight: "600",
  },

  inputWrapper: {
    borderRadius: Radius.medium,
    overflow: "hidden",
    borderWidth: 1.2,
    borderColor: Colors.light.border,
    backgroundColor: Colors.light.glass,
  },

  blur: {
    minHeight: 54,
    justifyContent: "center",
  },

  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingRight: Spacing.lg,
  },

  input: {
    flex: 1,
    paddingLeft: Spacing.lg,
    paddingVertical: 14,
    color: Colors.light.text,
    fontSize: Typography.body.fontSize,
  },

  toggleButton: {
    paddingLeft: Spacing.md,
    paddingVertical: Spacing.md,
  },

  toggleText: {
    color: Colors.light.primary,
    fontSize: Typography.caption.fontSize + 1,
    fontWeight: "700",
  },
});
