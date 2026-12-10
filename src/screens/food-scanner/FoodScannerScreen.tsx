import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  Image,
  Modal,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";

import {
  Camera,
  ImagePlus,
  ScanLine,
  AlertCircle,
  ArrowLeft,
} from "lucide-react-native";

import { Colors } from "../../theme/colors";
import { Spacing } from "../../theme/spacing";

type Props = {
  visible: boolean;
  onClose: () => void;
  onPhotoSelected: (photoUri: string) => void;
};

const PRIMARY = Colors.light.primary;
const DARK_PINK = "#C83F68";

const tipImages = [
  require("../../assets/images/scanner-tips/top-view.webp"),
  require("../../assets/images/scanner-tips/good-lighting.webp"),
  require("../../assets/images/scanner-tips/food-separation.webp"),
];

export default function FoodScannerScreen({
  visible,
  onClose,
  onPhotoSelected,
}: Props) {
  const handleCameraPress = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Camera Permission",
          "Please allow camera access to take food photos."
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });

      if (!result.canceled && result.assets.length > 0) {
        const photoUri = result.assets[0].uri;

        onClose();
        onPhotoSelected(photoUri);
      }
    } catch (error) {
      console.log("Camera error:", error);
      Alert.alert("Error", "Unable to open camera.");
    }
  };

  const handleGalleryPress = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });

      if (!result.canceled && result.assets.length > 0) {
        const photoUri = result.assets[0].uri;

        onClose();
        onPhotoSelected(photoUri);
      }
    } catch (error) {
      console.log("Gallery error:", error);
      Alert.alert("Error", "Unable to open gallery.");
    }
  };

  const tips = [
    {
      number: "01",
      title: "Capture from above",
      description: "Take the photo directly above your meal.",
      image: tipImages[0],
    },
    {
      number: "02",
      title: "Use good lighting",
      description: "Take photos in a bright place without shadows.",
      image: tipImages[1],
    },
    {
      number: "03",
      title: "Keep foods visible",
      description: "Keep different food items clearly visible.",
      image: tipImages[2],
    },
  ];

  const limitations = [
    {
      title: "Mixed Food & Hidden Ingredients",
      description:
        "AI may not identify every ingredient in mixed dishes or hidden foods.",
    },
    {
      title: "Oils, Sauces & Spices",
      description:
        "Oil, coconut milk, sauces and spices may not be detected from photos.",
    },
    {
      title: "Exact Portion Sizes",
      description:
        "AI estimates food quantities, so actual values may be different.",
    },
    {
      title: "Blurry or Unclear Photos",
      description:
        "Poor lighting and blurry images can affect food recognition.",
    },
    {
      title: "Covered or Overlapping Foods",
      description:
        "Foods covered by other items may not be recognized accurately.",
    },
  ];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.modalRoot}>
        <Pressable style={styles.backdrop} onPress={onClose} />

        <SafeAreaView style={styles.modalSurface} edges={["top"]}>
          <StatusBar barStyle="dark-content" />

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <Pressable
              onPress={onClose}
              style={({ pressed }) => [
                styles.backButton,
                pressed && styles.pressed,
              ]}
            >
              <ArrowLeft size={20} color={PRIMARY} strokeWidth={2.5} />
              <Text style={styles.backButtonText}>Back</Text>
            </Pressable>

            <View style={styles.header}>
              <View>
                <Text style={styles.eyebrow}>SMART NUTRITION</Text>
                <Text style={styles.title}>Food Scanner</Text>
                <Text style={styles.subtitle}>
                  Discover the nutrition in your meal
                </Text>
              </View>

              <View style={styles.headerIcon}>
                <ScanLine size={25} color={PRIMARY} strokeWidth={2} />
              </View>
            </View>

            <View style={styles.scanCard}>
              <Image
                source={require("../../assets/images/food-scanner-ai.jpg")}
                style={styles.scannerImage}
                resizeMode="contain"
              />
            </View>

            <View style={styles.actionRow}>
              <Pressable
                onPress={handleCameraPress}
                style={({ pressed }) => [
                  styles.glassButton,
                  pressed && styles.pressed,
                ]}
              >
                <Camera size={20} color={PRIMARY} strokeWidth={2} />
                <Text style={styles.glassButtonText}>Take Photo</Text>
              </Pressable>

              <Pressable
                onPress={handleGalleryPress}
                style={({ pressed }) => [
                  styles.glassButton,
                  pressed && styles.pressed,
                ]}
              >
                <ImagePlus size={20} color={PRIMARY} strokeWidth={2} />
                <Text style={styles.glassButtonText}>Gallery</Text>
              </Pressable>
            </View>

            <View style={styles.guideSection}>
              <View style={styles.sectionHeading}>
                <View>
                  <Text style={styles.sectionTitle}>Scanning Tips</Text>
                  <Text style={styles.sectionSubtitle}>
                    Get better results from your food photos
                  </Text>
                </View>

                <Text style={styles.sectionCaption}>PHOTO GUIDE</Text>
              </View>

              <View style={styles.tipsCard}>
                {tips.map((tip, index) => (
                  <View key={tip.number}>
                    <View style={styles.tipItem}>
                      <View style={styles.tipImageContainer}>
                        <Image
                          source={tip.image}
                          style={styles.tipImage}
                          resizeMode="contain"
                        />
                      </View>

                      <View style={styles.tipTextContainer}>
                        <Text style={styles.tipNumber}>{tip.number}</Text>
                        <Text style={styles.tipTitle}>{tip.title}</Text>
                        <Text style={styles.tipDescription}>
                          {tip.description}
                        </Text>
                      </View>
                    </View>

                    {index !== tips.length - 1 && (
                      <View style={styles.tipDivider} />
                    )}
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.limitationSection}>
              <View style={styles.sectionHeading}>
                <View>
                  <Text style={styles.sectionTitle}>Know the Limitations</Text>
                  <Text style={styles.sectionSubtitle}>
                    Things AI may not identify accurately
                  </Text>
                </View>

                <AlertCircle size={22} color={DARK_PINK} />
              </View>

              <View style={styles.limitationCard}>
                {limitations.map((item, index) => (
                  <View key={item.title}>
                    <View style={styles.limitationItem}>
                      <Text style={styles.limitationHeading}>{item.title}</Text>

                      <Text style={styles.limitationDescription}>
                        {item.description}
                      </Text>
                    </View>

                    {index !== limitations.length - 1 && (
                      <View style={styles.limitationDivider} />
                    )}
                  </View>
                ))}
              </View>
            </View>
          </ScrollView>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: "flex-end",
  },

  backdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(20, 23, 45, 0.42)",
  },

  modalSurface: {
    height: "92%",
    backgroundColor: Colors.light.background,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    overflow: "hidden",
  },

  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: 125,
  },

  backButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: Colors.light.glassBorder,
    marginBottom: 20,
    marginTop: 10,
  },

  backButtonText: {
    color: PRIMARY,
    fontSize: 14,
    fontFamily: "Outfit_700Bold",
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.xl,
  },

  eyebrow: {
    color: PRIMARY,
    fontSize: 10,
    letterSpacing: 1.7,
    fontFamily: "Outfit_700Bold",
    marginBottom: 5,
  },

  title: {
    color: Colors.light.text,
    fontSize: 29,
    fontFamily: "Outfit_700Bold",
  },

  subtitle: {
    color: Colors.light.textSecondary,
    fontSize: 13,
    fontFamily: "Outfit_400Regular",
    marginTop: 3,
  },

  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.light.glassBorder,
  },

  scanCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.light.glassBorder,
    shadowColor: "#6574C8",
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.08,
    shadowRadius: 15,
    elevation: 4,
    overflow: "hidden",
  },

  scannerImage: {
    width: "100%",
    height: 225,
    alignSelf: "center",
  },

  actionRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: Spacing.md,
  },

  glassButton: {
    flex: 1,
    height: 53,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.78)",
    borderWidth: 1.2,
    borderColor: "rgba(255,255,255,0.95)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    shadowColor: "#6574C8",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3,
  },

  glassButtonText: {
    color: PRIMARY,
    fontSize: 14,
    fontFamily: "Outfit_700Bold",
  },

  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.97 }],
  },

  guideSection: {
    marginTop: 29,
  },

  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 15,
  },

  sectionTitle: {
    color: Colors.light.text,
    fontSize: 20,
    fontFamily: "Outfit_700Bold",
  },

  sectionSubtitle: {
    color: Colors.light.textSecondary,
    fontSize: 12,
    fontFamily: "Outfit_400Regular",
    marginTop: 4,
  },

  sectionCaption: {
    color: DARK_PINK,
    fontSize: 9,
    letterSpacing: 1,
    fontFamily: "Outfit_700Bold",
  },

  tipsCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 15,
    borderWidth: 1,
    borderColor: "#F3D6DF",
  },

  tipItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 8,
  },

  tipImageContainer: {
    width: 95,
    height: 95,
    borderRadius: 15,
    overflow: "hidden",
    backgroundColor: "#FFF0F4",
  },

  tipImage: {
    width: "100%",
    height: "100%",
  },

  tipTextContainer: {
    flex: 1,
  },

  tipNumber: {
    color: DARK_PINK,
    fontSize: 10,
    letterSpacing: 1,
    fontFamily: "Outfit_700Bold",
    marginBottom: 3,
  },

  tipTitle: {
    color: Colors.light.text,
    fontSize: 15,
    fontFamily: "Outfit_700Bold",
    marginBottom: 4,
  },

  tipDescription: {
    color: Colors.light.textSecondary,
    fontSize: 12,
    lineHeight: 18,
    fontFamily: "Outfit_400Regular",
  },

  tipDivider: {
    height: 1,
    backgroundColor: "#F1E5EA",
    marginVertical: 8,
  },

  limitationSection: {
    marginTop: 29,
  },

  limitationCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: Colors.light.glassBorder,
  },

  limitationItem: {
    paddingVertical: 12,
  },

  limitationHeading: {
    color: DARK_PINK,
    fontSize: 13,
    fontFamily: "Outfit_700Bold",
    marginBottom: 4,
  },

  limitationDescription: {
    color: Colors.light.textSecondary,
    fontSize: 12,
    lineHeight: 18,
    fontFamily: "Outfit_400Regular",
  },

  limitationDivider: {
    height: 1,
    backgroundColor: "#EEF0F7",
  },
});
