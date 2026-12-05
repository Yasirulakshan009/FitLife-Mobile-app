import React from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
} from "react-native";

import { Typography } from "../../theme/typography";

interface NumberInputProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  unit: string;
}

export default function NumberInput({
  label,
  value,
  onChangeText,
  placeholder,
  unit,
}: NumberInputProps) {
  const handleChange = (text: string) => {
    const cleanedText = text.replace(/[^0-9.]/g, "");
    const parts = cleanedText.split(".");

    const formattedText =
      parts.length > 2
        ? `${parts[0]}.${parts.slice(1).join("")}`
        : cleanedText;

    onChangeText(formattedText);
  };

  return (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>

      <View style={styles.inputWrapper}>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={handleChange}
          placeholder={placeholder}
          placeholderTextColor="#9A9AAF"
          keyboardType="decimal-pad"
          maxLength={6}
        />

        <Text style={styles.unitText}>{unit}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  inputGroup: {
    width: "100%",
    gap: 8,
  },

  inputLabel: {
    color: "#3E4260",
    ...Typography.body,
    fontFamily: "Outfit_600SemiBold",
    fontSize: 13,
  },

  inputWrapper: {
    height: 53,
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1.2,
    borderColor: "#D8D3F2",
    borderRadius: 13,
    paddingHorizontal: 14,
  },

  input: {
    flex: 1,
    height: "100%",
    color: "#30334D",
    fontFamily: "Outfit_500Medium",
    fontSize: 15,
  },

  unitText: {
    color: "#4A55D6",
    fontFamily: "Outfit_600SemiBold",
    fontSize: 12,
  },
});
