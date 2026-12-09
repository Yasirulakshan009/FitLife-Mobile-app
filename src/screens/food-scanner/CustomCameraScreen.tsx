import React, { useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  StatusBar,
  Alert,
} from "react-native";

import { CameraView, useCameraPermissions } from "expo-camera";

import * as ImagePicker from "expo-image-picker";

import { SafeAreaView } from "react-native-safe-area-context";

import {
  X,
  Zap,
  ZapOff,
  Image as ImageIcon,
  RotateCcw,
  Camera,
} from "lucide-react-native";

type Props = {
  onClose: () => void;
  onPhotoCaptured?: (uri: string) => void;
};

export default function CustomCameraScreen({
  onClose,
  onPhotoCaptured,
}: Props) {
  const cameraRef = useRef<CameraView>(null);

  const [permission, requestPermission] = useCameraPermissions();

  const [torch, setTorch] = useState(false);
  const [facing, setFacing] = useState<"back" | "front">("back");
  const [capturing, setCapturing] = useState(false);

  const handleCapture = async () => {
    if (!cameraRef.current || capturing) return;

    try {
      setCapturing(true);

      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.85,
      });

      if (photo?.uri) {
        onPhotoCaptured?.(photo.uri);
      }
    } catch (error) {
      Alert.alert("Camera Error", "Unable to capture photo.");
    } finally {
      setCapturing(false);
    }
  };

  const handleGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: false,
        quality: 0.85,
      });

      if (!result.canceled && result.assets[0]?.uri) {
        onPhotoCaptured?.(result.assets[0].uri);
        onClose();
      }
    } catch (error) {
      Alert.alert("Gallery Error", "Unable to open gallery.");
    }
  };

  if (!permission) {
    return <View style={styles.permissionContainer} />;
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.permissionContainer}>
        <Text style={styles.permissionTitle}>Camera Permission Required</Text>

        <Text style={styles.permissionText}>
          Allow camera access to scan your food.
        </Text>

        <Pressable style={styles.permissionButton} onPress={requestPermission}>
          <Text style={styles.permissionButtonText}>Allow Camera</Text>
        </Pressable>

        <Pressable onPress={onClose}>
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar hidden />

      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        facing={facing}
        enableTorch={torch}
      />

      <SafeAreaView style={styles.overlay}>
        <View style={styles.topBar}>
          <Pressable style={styles.topButton} onPress={onClose}>
            <X size={23} color="#FFFFFF" />
          </Pressable>

          <View style={styles.headerText}>
            <Text style={styles.title}>Food Scanner</Text>
            <Text style={styles.subtitle}>
              Position your food inside the frame
            </Text>
          </View>

          <Pressable
            style={styles.topButton}
            onPress={() => setTorch((current) => !current)}
          >
            {torch ? (
              <Zap size={22} color="#FFD76A" />
            ) : (
              <ZapOff size={22} color="#FFFFFF" />
            )}
          </Pressable>
        </View>

        <View style={styles.scanArea}>
          <View style={styles.scanFrame}>
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />
          </View>

          <Text style={styles.scanHint}>Place your food inside the frame</Text>
        </View>

        <View style={styles.bottomControls}>
          <Pressable style={styles.sideButton} onPress={handleGallery}>
            <ImageIcon size={25} color="#FFFFFF" />
            <Text style={styles.controlLabel}>Gallery</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.captureButton,
              pressed && { transform: [{ scale: 0.93 }] },
              capturing && { opacity: 0.5 },
            ]}
            onPress={handleCapture}
            disabled={capturing}
          >
            <View style={styles.captureInner} />
          </Pressable>

          <Pressable
            style={styles.sideButton}
            onPress={() =>
              setFacing((current) => (current === "back" ? "front" : "back"))
            }
          >
            <RotateCcw size={25} color="#FFFFFF" />
            <Text style={styles.controlLabel}>Flip</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },

  overlay: {
    flex: 1,
    justifyContent: "space-between",
  },

  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 22,
    paddingTop: 12,
  },

  topButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(0,0,0,0.4)",
    alignItems: "center",
    justifyContent: "center",
  },

  headerText: {
    alignItems: "center",
  },

  title: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "700",
  },

  subtitle: {
    color: "#E0E0E0",
    fontSize: 11,
    marginTop: 4,
  },

  scanArea: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  scanFrame: {
    width: "82%",
    height: 280,
    position: "relative",
  },

  corner: {
    position: "absolute",
    width: 38,
    height: 38,
    borderColor: "#FFFFFF",
  },

  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 12,
  },

  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 12,
  },

  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 12,
  },

  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 12,
  },

  scanHint: {
    color: "#FFFFFF",
    fontSize: 13,
    marginTop: 25,
    backgroundColor: "rgba(0,0,0,0.45)",
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    overflow: "hidden",
  },

  bottomControls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: 35,
    paddingBottom: 28,
  },

  sideButton: {
    alignItems: "center",
    justifyContent: "center",
    width: 65,
    gap: 7,
  },

  controlLabel: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "600",
  },

  captureButton: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 4,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  captureInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#FFFFFF",
  },

  permissionContainer: {
    flex: 1,
    backgroundColor: "#171927",
    alignItems: "center",
    justifyContent: "center",
    padding: 25,
  },

  permissionTitle: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "700",
  },

  permissionText: {
    color: "#B9BDD0",
    fontSize: 14,
    textAlign: "center",
    marginTop: 12,
    marginBottom: 25,
  },

  permissionButton: {
    backgroundColor: "#4A55D6",
    paddingHorizontal: 28,
    paddingVertical: 13,
    borderRadius: 12,
  },

  permissionButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },

  cancelText: {
    color: "#FFFFFF",
    marginTop: 20,
  },
});
