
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
        <BlurView intensity={25} tint="dark" style={styles.blur}>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              placeholder={placeholder}
              placeholderTextColor="#8A9690"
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
    gap: 8,
  },

  label: {
    color: "#E5EDE7",
    fontSize: 14,
    fontWeight: "600",
  },

  inputWrapper: {
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
  },

  blur: {
    minHeight: 54,
    justifyContent: "center",
  },

  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 16,
  },

  input: {
    flex: 1,
    paddingLeft: 16,
    paddingVertical: 14,
    color: "#FFFFFF",
    fontSize: 15,
  },

  toggleButton: {
    paddingLeft: 12,
    paddingVertical: 10,
  },

  toggleText: {
    color: "#4ADE80",
    fontSize: 13,
    fontWeight: "700",
  },
});
