import React from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from "react-native";

import { Typography } from "../../theme/typography";

interface OptionButtonProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  description?: string;
}

export default function OptionButton({
  label,
  selected,
  onPress,
  description,
}: OptionButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      style={[
        styles.optionButton,
        description && styles.descriptiveOption,
        selected && styles.selectedOption,
      ]}
    >
      <View style={styles.optionContent}>
        <Text
          style={[
            styles.optionText,
            selected && styles.selectedOptionText,
          ]}
        >
          {label}
        </Text>

        {description ? (
          <Text style={styles.optionDescription}>
            {description}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
optionButton: {
    flex: 1,
    minWidth: 0,
    minHeight: 45,
    paddingHorizontal: 8,
    paddingVertical: 11,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D8D3F2",
},

  descriptiveOption: {
    width: "100%",
    minHeight: 68,
    alignItems: "flex-start",
    paddingHorizontal: 15,
    paddingVertical: 12,
  },

  optionContent: {
    width: "100%",
    gap: 4,
  },

  optionText: {
    color: "#25243A",
    ...Typography.body,
    fontFamily: "Outfit_600SemiBold",
    fontSize: 13,
  },

  optionDescription: {
    color: "#62627A",
    ...Typography.caption,
    fontFamily: "Outfit_500Medium",
    fontSize: 12,
    lineHeight: 17,
  },

  selectedOption: {
    backgroundColor: "#F0EDFF",
    borderColor: "#4A55D6",
    borderWidth: 1.4,
  },

  selectedOptionText: {
    color: "#25243A",
    fontFamily: "Outfit_700Bold",
  },
});
