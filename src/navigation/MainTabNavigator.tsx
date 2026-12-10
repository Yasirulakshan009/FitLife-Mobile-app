
import React, { useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  Pressable,
  useWindowDimensions,
  Alert,
} from "react-native";

import {
  createBottomTabNavigator,
  BottomTabBarProps,
} from "@react-navigation/bottom-tabs";

import { useSafeAreaInsets } from "react-native-safe-area-context";

import Svg, { Path } from "react-native-svg";
import { LinearGradient } from "expo-linear-gradient";

import { ScanLine } from "lucide-react-native";

import {
  BookOpen,
  AppleLogo,
  Person,
  UserCircle,
} from "phosphor-react-native";

import * as ImagePicker from "expo-image-picker";

import HomeScreen from "../screens/home/HomeScreen";
import NutritionScreen from "../screens/nutrition/NutritionScreen";

import { Colors } from "../theme/colors";
import { Spacing } from "../theme/spacing";
import { Typography } from "../theme/typography";

const Tab = createBottomTabNavigator();

const PRIMARY = Colors.light.primary;
const SECONDARY = "#5F7CEA";
const ICON_COLOR = "#5A5F7A";
const DOT_COLOR = "#5B6FE0";
const DOT_SIZE = 16;

const BAR_HEIGHT = 55;
const SCAN_SIZE = 64;
const TOP_RADIUS = 35;

const GAP = 10;
const CIRCLE_CENTER_Y = 0;
const SHOULDER_WIDTH = 85;
const BOWL_ANGLE = 56;

const NOTCH_R = SCAN_SIZE / 2 + GAP;
const SCAN_SLOT = NOTCH_R * 2 + 24;

const TAB_ICONS: Record<string, React.ComponentType<any>> = {
  Home: BookOpen,
  Nutrition: AppleLogo,
  Body: Person,
  Profile: UserCircle,
};

function BodyScreen() {
  return <PlaceholderScreen title="3D Body Avatar" />;
}

function ProfileScreen() {
  return <PlaceholderScreen title="Profile" />;
}

function PlaceholderScreen({ title }: { title: string }) {
  return (
    <View style={styles.placeholder}>
      <Text style={styles.placeholderTitle}>{title}</Text>
      <Text style={styles.placeholderSubtitle}>
        Coming Soon
      </Text>
    </View>
  );
}

function buildBarPath(W: number, H: number) {
  const cx = W / 2;
  const R = TOP_RADIUS;
  const r = NOTCH_R;
  const cy = CIRCLE_CENTER_Y;

  const phi = (BOWL_ANGLE * Math.PI) / 180;

  const p1x = cx - r * Math.sin(phi);
  const p2x = cx + r * Math.sin(phi);
  const py = cy + r * Math.cos(phi);

  const ax = cx - SHOULDER_WIDTH;
  const bx = cx + SHOULDER_WIDTH;

  const dx = p1x - ax;
  const k = dx * 0.5;

  const tx = Math.cos(phi);
  const ty = Math.sin(phi);

  return [
    `M 0 ${R}`,
    `A ${R} ${R} 0 0 1 ${R} 0`,
    `H ${ax}`,
    `C ${ax + k} 0, ${p1x - tx * k} ${py - ty * k}, ${p1x} ${py}`,
    `A ${r} ${r} 0 0 0 ${p2x} ${py}`,
    `C ${p2x + tx * k} ${py - ty * k}, ${bx - k} 0, ${bx} 0`,
    `H ${W - R}`,
    `A ${R} ${R} 0 0 1 ${W} ${R}`,
    `V ${H}`,
    `H 0`,
    "Z",
  ].join(" ");
}

function CustomTabBar({
  state,
  navigation,
}: BottomTabBarProps) {
  const { width } = useWindowDimensions();

  const insets = useSafeAreaInsets();

  const totalHeight = BAR_HEIGHT + insets.bottom;

  const path = buildBarPath(width, totalHeight);

  const leftRoutes = state.routes.filter(
    (route) =>
      route.name === "Home" ||
      route.name === "Nutrition"
  );

  const rightRoutes = state.routes.filter(
    (route) =>
      route.name === "Body" ||
      route.name === "Profile"
  );

  // Open the phone's original camera
  const handleNativeCamera = async () => {
    try {
      const permission =
        await ImagePicker.requestCameraPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Camera Permission Required",
          "Please allow camera access to take food photos."
        );
        return;
      }

      const result =
        await ImagePicker.launchCameraAsync({
          mediaTypes: ["images"],
          allowsEditing: true,
          quality: 0.85,
        });

      if (
        !result.canceled &&
        result.assets.length > 0
      ) {
        const photoUri = result.assets[0].uri;

        console.log("Captured image:", photoUri);

        // Next step: Send this image to Food Details screen.
      }
    } catch (error) {
      console.log("Camera error:", error);

      Alert.alert(
        "Camera Error",
        "Unable to open the camera. Please try again."
      );
    }
  };

  const renderTab = (
    route: (typeof state.routes)[number]
  ) => {
    const Icon = TAB_ICONS[route.name];

    if (!Icon) return null;

    const isActive =
      state.routes[state.index]?.key === route.key;

    return (
      <Pressable
        key={route.key}
        onPress={() => navigation.navigate(route.name)}
        style={styles.tabItem}
      >
        <View style={styles.iconWrap}>
          {isActive && (
            <View style={styles.activeDot} />
          )}

          <Icon
            size={30}
            color={ICON_COLOR}
            weight="regular"
          />
        </View>
      </Pressable>
    );
  };

  return (
    <View
      style={[
        styles.tabBar,
        { height: totalHeight },
      ]}
    >
      <Svg
        width={width}
        height={totalHeight}
        style={StyleSheet.absoluteFill}
      >
        <Path
          d={path}
          fill="#FFFFFF"
          stroke={Colors.light.glassBorder}
          strokeWidth={1}
        />
      </Svg>

      <View
        style={[
          styles.row,
          { height: BAR_HEIGHT },
        ]}
      >
        <View style={styles.tabGroup}>
          {leftRoutes.map(renderTab)}
        </View>

        <View style={styles.scanSlot} />

        <View style={styles.tabGroup}>
          {rightRoutes.map(renderTab)}
        </View>
      </View>

      {/* Original Phone Camera Button */}
      <Pressable
        onPress={handleNativeCamera}
        style={({ pressed }) => [
          styles.scanCircle,
          {
            left: width / 2 - SCAN_SIZE / 2,
          },
          pressed && {
            transform: [{ scale: 0.94 }],
          },
        ]}
      >
        <LinearGradient
          colors={[PRIMARY, SECONDARY]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.scanGradient}
        >
          <ScanLine
            size={30}
            color="#FFFFFF"
            strokeWidth={2.5}
          />
        </LinearGradient>
      </Pressable>
    </View>
  );
}

export default function MainTabNavigator() {
  const [hideTabBar, setHideTabBar] = useState(false);

  return (
    <Tab.Navigator
      tabBar={(props) =>
        hideTabBar ? null : (
          <CustomTabBar {...props} />
        )
      }
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
      />

      <Tab.Screen name="Nutrition">
        {() => (
          <NutritionScreen
            onMealDetailsVisibilityChange={setHideTabBar}
          />
        )}
      </Tab.Screen>

      <Tab.Screen
        name="Body"
        component={BodyScreen}
      />

      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  placeholder: {
    flex: 1,
    backgroundColor: Colors.light.background,
    justifyContent: "center",
    alignItems: "center",
  },

  placeholderTitle: {
    color: Colors.light.text,
    ...Typography.heading,
  },

  placeholderSubtitle: {
    color: PRIMARY,
    ...Typography.caption,
    marginTop: Spacing.sm,
  },

  tabBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    shadowColor: "#5B6FE0",
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 16,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingTop: 6,
  },

  tabGroup: {
    flex: 1,
    height: "100%",
    flexDirection: "row",
  },

  scanSlot: {
    width: SCAN_SLOT,
  },

  tabItem: {
    flex: 1,
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },

  iconWrap: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
  },

  activeDot: {
    position: "absolute",
    top: 2,
    left: 2,
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
    backgroundColor: DOT_COLOR,
  },

  scanCircle: {
    position: "absolute",
    top: CIRCLE_CENTER_Y - SCAN_SIZE / 2,
    width: SCAN_SIZE,
    height: SCAN_SIZE,
    borderRadius: SCAN_SIZE / 2,
    overflow: "hidden",
    shadowColor: "#5B6FE0",
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.4,
    shadowRadius: 14,
    elevation: 12,
  },

  scanGradient: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: SCAN_SIZE / 2,
  },
});
