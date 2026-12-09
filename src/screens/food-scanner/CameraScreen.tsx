
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  StatusBar,
  SafeAreaView,
} from "react-native";

import {
  X,
  Zap,
  ZapOff,
  Image as ImageIcon,
  RefreshCw,
  ScanLine,
  Info,
} from "lucide-react-native";

import { Colors } from "../../theme/colors";
import { Spacing } from "../../theme/spacing";

const PRIMARY = Colors.light.primary;
const WHITE = "#FFFFFF";


export default function CameraScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content"/>

      <View style={styles.container}>
        <View style={styles.topBar}>
          <Pressable style={styles.topButton}>
            <X size={23} color={WHITE} />
          </Pressable>

          <View style={styles.titleContainer}>
            <Text style={styles.appTitle}>FITLIFE</Text>
            <Text style={styles.subtitle}>FOOD SCANNER</Text>
          </View>

          <Pressable style={styles.topButton}>
            <Zap size={21} color={WHITE} />
          </Pressable>
        </View>

        <View style={styles.previewArea}>
          <View style={styles.previewPlaceholder}>
            <View style={styles.previewIcon}>
              <ScanLine size={34} color="#AEB6FF" />
            </View>

            <Text style={styles.previewTitle}>
              Camera Preview
            </Text>

            <Text style={styles.previewDescription}>
              Your food will appear here
            </Text>
          </View>

          <View style={styles.scanFrame}>
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />

            <View style={styles.scanLine} />
          </View>

          <View style={styles.instructionContainer}>
            <View style={styles.instructionIcon}>
              <Info size={15} color="#FFFFFF" />
            </View>

            <Text style={styles.instructionText}>
              Position your meal inside the frame
            </Text>
          </View>
        </View>

        <View style={styles.bottomSection}>
          <Text style={styles.bottomTitle}>
            Ready to Scan?
          </Text>

          <Text style={styles.bottomDescription}>
            Capture your meal to discover its nutritional values.
          </Text>

          <View style={styles.controls}>
            <Pressable style={styles.sideButton}>
              <ImageIcon size={24} color={WHITE} />
              <Text style={styles.controlLabel}>Gallery</Text>
            </Pressable>

            <Pressable style={styles.captureButton}>
              <View style={styles.captureInner} />
            </Pressable>

            <Pressable style={styles.sideButton}>
              <RefreshCw size={23} color={WHITE} />
              <Text style={styles.controlLabel}>Flip</Text>
            </Pressable>
          </View>

          <Text style={styles.footerText}>
            Make sure your food is clearly visible
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#090A10",
  },
  container: {
    flex: 1,
    backgroundColor: "#090A10",
  },
  topBar: {
    height: 76,
    paddingHorizontal: Spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  topButton: {
    width: 43,
    height: 43,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.10)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.13)",
    alignItems: "center",
    justifyContent: "center",
  },
  titleContainer: {
    alignItems: "center",
    gap: 2,
  },
  appTitle: {
    color: WHITE,
    fontSize: 17,
    fontFamily: "Outfit_700Bold",
    letterSpacing: 2,
  },
  subtitle: {
    color: "#A9B0D9",
    fontSize: 9,
    fontFamily: "Outfit_600SemiBold",
    letterSpacing: 2,
  },
  previewArea: {
    flex: 1,
    marginHorizontal: 16,
    borderRadius: 25,
    overflow: "hidden",
    backgroundColor: "#20222D",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  previewPlaceholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  previewIcon: {
    width: 76,
    height: 76,
    borderRadius: 25,
    backgroundColor: "rgba(95,124,234,0.17)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  previewTitle: {
    color: WHITE,
    fontSize: 17,
    fontFamily: "Outfit_600SemiBold",
  },
  previewDescription: {
    color: "#A6A9B8",
    fontSize: 12,
    fontFamily: "Outfit_400Regular",
    marginTop: 5,
  },
  scanFrame: {
    width: 245,
    height: 245,
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
  corner: {
    width: 35,
    height: 35,
    position: "absolute",
    borderColor: "#8492FF",
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderTopLeftRadius: 12,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderTopRightRadius: 12,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderBottomLeftRadius: 12,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderBottomRightRadius: 12,
  },
  scanLine: {
    width: "88%",
    height: 2,
    backgroundColor: "#8492FF",
    opacity: 0.8,
  },
  instructionContainer: {
    position: "absolute",
    bottom: 24,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(0,0,0,0.45)",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
  },
  instructionIcon: {
    width: 19,
    height: 19,
    borderRadius: 10,
    backgroundColor: "rgba(95,124,234,0.6)",
    alignItems: "center",
    justifyContent: "center",
  },
  instructionText: {
    color: WHITE,
    fontSize: 11,
    fontFamily: "Outfit_500Medium",
  },
  bottomSection: {
    paddingHorizontal: 25,
    paddingTop: 22,
    paddingBottom: 22,
    alignItems: "center",
  },
  bottomTitle: {
    color: WHITE,
    fontSize: 20,
    fontFamily: "Outfit_700Bold",
  },
  bottomDescription: {
    color: "#A6A9B8",
    fontSize: 12,
    fontFamily: "Outfit_400Regular",
    textAlign: "center",
    marginTop: 6,
    lineHeight: 19,
  },
  controls: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 27,
    paddingHorizontal: 15,
  },
  sideButton: {
    width: 58,
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  controlLabel: {
    color: "#D1D3DF",
    fontSize: 11,
    fontFamily: "Outfit_500Medium",
  },
  captureButton: {
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 4,
    borderColor: WHITE,
    alignItems: "center",
    justifyContent: "center",
  },
  captureInner: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: PRIMARY,
  },
  footerText: {
    color: "#85899B",
    fontSize: 10,
    fontFamily: "Outfit_400Regular",
    marginTop: 22,
  },
});
