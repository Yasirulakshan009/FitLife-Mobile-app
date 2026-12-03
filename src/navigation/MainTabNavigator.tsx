
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
} from "react-native";

import {
  createBottomTabNavigator,
  BottomTabBarProps,
} from "@react-navigation/bottom-tabs";

import { BlurView } from "expo-blur";

import {
  Home,
  Utensils,
  ScanLine,
  UserRound,
  PersonStanding,
} from "lucide-react-native";

import HomeScreen from "../screens/home/HomeScreen";

import { Colors } from "../theme/colors";
import { Spacing, Radius } from "../theme/spacing";
import { Typography } from "../theme/typography";

const Tab = createBottomTabNavigator();

const APPLE_BLUE = Colors.light.primary;
const ICON_DEFAULT = "#000000";

function NutritionScreen() {
  return <PlaceholderScreen title="Nutrition" />;
}

function ScanScreen() {
  return <PlaceholderScreen title="Food Scanner" />;
}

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

function CustomTabBar({
  state,
  navigation,
}: BottomTabBarProps) {

  const icons = [
    Home,
    Utensils,
    ScanLine,
    PersonStanding,
    UserRound,
  ];

  return (
    <View style={styles.tabBarPosition}>
      <BlurView
        intensity={20}
        tint="light"
        style={styles.tabBar}
      >
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const Icon = icons[index];
          const isScan = route.name === "Scan";

          return (
            <Pressable
              key={route.key}
              onPress={() => navigation.navigate(route.name)}
              style={styles.tabItem}
            >
              <Icon
                size={isScan ? 40 : 22}
                color={focused ? APPLE_BLUE : ICON_DEFAULT}
                strokeWidth={focused ? 3 : 2.5}
              />

              {!isScan && (
                <Text
                  style={[
                    styles.tabLabel,
                    focused && styles.activeLabel,
                  ]}
                >
                  {route.name}
                </Text>
              )}
            </Pressable>
          );
        })}
      </BlurView>
    </View>
  );
}

export default function MainTabNavigator() {
  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Nutrition" component={NutritionScreen} />
      <Tab.Screen name="Scan" component={ScanScreen} />
      <Tab.Screen name="Body" component={BodyScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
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
    color: APPLE_BLUE,
    ...Typography.caption,
    marginTop: Spacing.sm,
  },

  tabBarPosition: {
    position: "absolute",
    bottom: 25,
    left: 0,
    right: 0,
    alignItems: "center",
  },

  tabBar: {
    width: "90%",
    height: 65,
    borderRadius: Radius.extraLarge,
    overflow: "hidden",

    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",

    backgroundColor: Colors.light.glass,

    borderWidth: 1,
    borderColor: Colors.light.glassBorder,

    paddingHorizontal: Spacing.sm,

    shadowColor: "#7189B8",
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 12,
  },

  tabItem: {
    flex: 1,
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.xs,
  },

  tabLabel: {
    color: ICON_DEFAULT,
    fontSize: Typography.caption.fontSize - 2,
    fontWeight: "600",
  },

  activeLabel: {
    color: APPLE_BLUE,
  },
});
