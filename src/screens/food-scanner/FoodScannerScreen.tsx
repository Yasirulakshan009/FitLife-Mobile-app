import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
  StatusBar,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Camera,
  ImagePlus,
  ScanLine,
  AlertCircle,
  CheckCircle2,
} from "lucide-react-native";

import { Colors } from "../../theme/colors";
import { Spacing } from "../../theme/spacing";

const PRIMARY = Colors.light.primary;
const DARK_PINK = "#C83F68";

const tipImages = [
  require("../../assets/images/scanner-tips/top-view.webp"),
  require("../../assets/images/scanner-tips/good-lighting.webp"),
  require("../../assets/images/scanner-tips/food-separation.webp"),
];

const stepImages = [
  require("../../assets/images/scanner-steps/take-photo.webp"),
  require("../../assets/images/scanner-steps/ai-detection.webp"),
  require("../../assets/images/scanner-steps/nutrition-result.webp"),
];

export default function FoodScannerScreen() {
  const handleCameraPress = () => {
    Alert.alert("Camera", "Camera feature will be connected in the next step.");
  };

  const handleGalleryPress = () => {
    Alert.alert(
      "Gallery",
      "Gallery feature will be connected in the next step."
    );
  };

  const tips = [
    {
      number: "01",
      title: "Capture from above",
      description:
        "Take the photo directly above your meal. Make sure the entire plate and all food items are visible inside the picture.",
      image: tipImages[0],
    },
    {
      number: "02",
      title: "Use good lighting",
      description:
        "Take photos in a bright place. Avoid dark areas, strong shadows and blurry pictures so the AI can see the food clearly.",
      image: tipImages[1],
    },
    {
      number: "03",
      title: "Keep foods visible",
      description:
        "Try to keep different food items separated. Avoid covering food with other items, plates or containers.",
      image: tipImages[2],
    },
  ];

  const limitations = [
    {
      number: "01",
      title: "Mixed Food & Hidden Ingredients",
      points: [
        "AI may not identify every ingredient in mixed rice, curries, soups and combined dishes.",
        "Ingredients hidden inside food or under other ingredients may not be recognized.",
      ],
    },
    {
      number: "02",
      title: "Oils, Sauces & Spices",
      points: [
        "Cooking oil, coconut milk, butter and sauces may not be visible in the photo.",
        "Salt, sugar and spices used during cooking may not be detected.",
        "These ingredients can significantly affect the actual calorie and nutrient values.",
      ],
    },
    {
      number: "03",
      title: "Exact Portion Sizes",
      points: [
        "AI estimates food quantities using the visible image.",
        "A photo cannot always show the exact weight or quantity of food.",
        "Estimated calories and nutrients may therefore differ from the actual amount.",
      ],
    },
    {
      number: "04",
      title: "Blurry or Unclear Photos",
      points: [
        "Low lighting, blurry images and strong shadows can affect food recognition.",
        "Distant or low-quality photos may make it difficult to identify individual food items.",
      ],
    },
    {
      number: "05",
      title: "Covered or Overlapping Foods",
      points: [
        "Food hidden under other foods may not be detected properly.",
        "Items inside containers or covered by packaging may not be recognized.",
        "Keeping each food item visible can improve recognition.",
      ],
    },
  ];

  const steps = [
    {
      number: "01",
      title: "Take or upload a photo",
      description:
        "Capture your meal using the camera or select an existing photo from your gallery.",
      image: stepImages[0],
    },
    {
      number: "02",
      title: "AI identifies your food",
      description:
        "The AI examines the image and estimates the food items and their portion sizes.",
      image: stepImages[1],
    },
    {
      number: "03",
      title: "Review your nutrition",
      description:
        "Check the estimated calories, protein, carbohydrates and fat. Edit the details before saving your meal.",
      image: stepImages[2],
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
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

          <View style={styles.tipsContainer}>
            {tips.map((tip) => (
              <View key={tip.number} style={styles.tipCard}>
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
                  <Text style={styles.tipDescription}>{tip.description}</Text>
                </View>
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
            {limitations.map((item) => (
              <View key={item.number} style={styles.limitationItem}>
                <Text style={styles.limitationHeading}>
                  <Text style={styles.limitationNumberText}>
                    {item.number}.{" "}
                  </Text>
                  {item.title}
                </Text>

                {item.points.map((point, index) => (
                  <View key={index} style={styles.limitationPoint}>
                    <Text style={styles.limitationBullet}>•</Text>
                    <Text style={styles.limitationPointText}>{point}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        </View>

        <View style={styles.howSection}>
          <View style={styles.sectionHeading}>
            <View>
              <Text style={styles.sectionTitle}>How It Works</Text>
              <Text style={styles.sectionSubtitle}>
                Three simple steps to track your meal
              </Text>
            </View>
            <Text style={styles.sectionCaption}>3 EASY STEPS</Text>
          </View>

          <View style={styles.stepsCard}>
            {steps.map((step, index) => (
              <View key={step.number} style={styles.stepItem}>
                <View style={styles.stepImageContainer}>
                  <Image
                    source={step.image}
                    style={styles.stepImage}
                    resizeMode="contain"
                  />
                </View>

                <View style={styles.stepContent}>
                  <Text style={styles.stepNumber}>STEP {step.number}</Text>
                  <Text style={styles.stepTitle}>{step.title}</Text>
                  <Text style={styles.stepDescription}>{step.description}</Text>
                </View>

                {index !== steps.length - 1 && (
                  <View style={styles.stepDivider} />
                )}
              </View>
            ))}
          </View>
        </View>
        <View style={styles.bottomNote}>
          <CheckCircle2 size={16} color={PRIMARY} />
          <Text style={styles.bottomNoteText}>
            Review your AI-generated nutrition estimates before adding meals to
            your food diary.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: 125,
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
    borderTopRightRadius: 80,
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
    height: 270,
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
    shadowOpacity: 0.10,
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
  tipsContainer: {
    gap: 13,
  },
  tipCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 13,
    borderWidth: 1,
    borderColor: "#F3D6DF",
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  tipImageContainer: {
    width: 112,
    height: 116,
    borderRadius: 16,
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
    fontSize: 11,
    letterSpacing: 1,
    fontFamily: "Outfit_700Bold",
    marginBottom: 4,
  },
  tipTitle: {
    color: Colors.light.text,
    fontSize: 16,
    fontFamily: "Outfit_700Bold",
    marginBottom: 6,
  },
  tipDescription: {
    color: Colors.light.textSecondary,
    fontSize: 12,
    lineHeight: 19,
    fontFamily: "Outfit_400Regular",
  },
  limitationSection: {
    marginTop: 29,
  },
  limitationCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 17,
    borderWidth: 1,
    borderColor: Colors.light.glassBorder,
  },
  limitationItem: {
    marginBottom: 17,
  },
  limitationHeading: {
    color: DARK_PINK,
    fontSize: 14,
    lineHeight: 21,
    fontFamily: "Outfit_700Bold",
    marginBottom: 7,
  },
  limitationNumberText: {
    color: DARK_PINK,
    fontSize: 14,
    fontFamily: "Outfit_700Bold",
  },
  limitationPoint: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginBottom: 5,
    paddingLeft: 3,
  },
  limitationBullet: {
    color: DARK_PINK,
    fontSize: 14,
    lineHeight: 19,
    fontFamily: "Outfit_700Bold",
  },
  limitationPointText: {
    flex: 1,
    color: Colors.light.textSecondary,
    fontSize: 12,
    lineHeight: 19,
    fontFamily: "Outfit_400Regular",
  },
  howSection: {
    marginTop: 29,
  },
  stepsCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 15,
    borderWidth: 1,
    borderColor: Colors.light.glassBorder,
  },
  stepItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 10,
  },
  stepImageContainer: {
    width: 100,
    height: 105,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#EEF0FF",
  },
  stepImage: {
    width: "100%",
    height: "100%",
  },
  stepContent: {
    flex: 1,
  },
  stepNumber: {
    color: PRIMARY,
    fontSize: 10,
    letterSpacing: 1,
    fontFamily: "Outfit_700Bold",
    marginBottom: 5,
  },
  stepTitle: {
    color: Colors.light.text,
    fontSize: 15,
    fontFamily: "Outfit_700Bold",
    marginBottom: 5,
  },
  stepDescription: {
    color: Colors.light.textSecondary,
    fontSize: 12,
    lineHeight: 18,
    fontFamily: "Outfit_400Regular",
  },
  stepDivider: {
    height: 1,
    backgroundColor: "#EEF0F7",
    marginVertical: 9,
  },

  bottomNote: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginTop: 20,
    paddingHorizontal: 4,
  },
  bottomNoteText: {
    flex: 1,
    color: Colors.light.textSecondary,
    fontSize: 11,
    lineHeight: 18,
    fontFamily: "Outfit_400Regular",
  },
});
