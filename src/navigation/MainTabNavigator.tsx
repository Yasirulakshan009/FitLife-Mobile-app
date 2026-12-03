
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

const Tab = createBottomTabNavigator();

const GREEN = "#4ADE80";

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
        intensity={40}
        tint="dark"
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
                color={focused ? GREEN : "#FFFFFF"}
                strokeWidth={focused ? 2.5 : 2}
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
      <Tab.Screen
        name="Home"
        component={HomeScreen}
      />

      <Tab.Screen
        name="Nutrition"
        component={NutritionScreen}
      />

      <Tab.Screen
        name="Scan"
        component={ScanScreen}
      />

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
    backgroundColor: "#101713",
    justifyContent: "center",
    alignItems: "center",
  },

  placeholderTitle: {
    color: "#F4F7F4",
    fontSize: 26,
    fontWeight: "700",
  },

  placeholderSubtitle: {
    color: GREEN,
    fontSize: 14,
    marginTop: 8,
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
    borderRadius: 40,
    overflow: "hidden",

    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",

    backgroundColor: "rgba(8,18,12,0.55)",

    borderWidth: 1,
    borderColor: "rgba(210,255,220,0.16)",

    paddingHorizontal: 8,
    elevation: 18,
  },

  tabItem: {
    flex: 1,
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },

  tabLabel: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "600",
  },

  activeLabel: {
    color: GREEN,
  },

});
