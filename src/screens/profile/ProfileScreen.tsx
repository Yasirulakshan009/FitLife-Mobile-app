import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  StatusBar,
  Alert,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { doc, onSnapshot } from "firebase/firestore";
import { signOut } from "firebase/auth";

import {
  ChevronsRight,
  LogOut,
  Target,
  User,
  Activity,
  Settings,
} from "lucide-react-native";

import { Colors } from "../../theme/colors";
import { auth, db } from "../../services/firebase/firebaseConfig";
import { useNavigation } from "@react-navigation/native";

const PRIMARY = "#4A55D6";
const SECONDARY = "#5F7CEA";
const TEXT_DARK = "#20233A";
const TEXT_MUTED = "#8A8FA5";
const TAB_BAR_HEIGHT = 55;

type MenuItem = {
  id: string;
  title: string;
  Icon: React.ComponentType<any>;
};

const menuItems: MenuItem[] = [
  { id: "personal", title: "Personal Details", Icon: User },
  { id: "activity", title: "Activity Level", Icon: Activity },
  { id: "goal", title: "Goal Setting", Icon: Target },
  { id: "manage", title: "Manage Account", Icon: Settings },
];

const formatValue = (value: unknown) => {
  if (value === null || value === undefined || value === "") return "--";
  return String(value);
};

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const user = auth.currentUser;
  const navigation = useNavigation<any>();

  const [stats, setStats] = useState({
    weight: "--",
    age: "--",
    height: "--",
  });

  useEffect(() => {
    if (!user) return;

    const unsubscribe = onSnapshot(
      doc(db, "users", user.uid),
      (snapshot) => {
        if (!snapshot.exists()) return;

        const data = snapshot.data();
        const personalDetails = data.personalDetails ?? {};

        setStats({
          weight: formatValue(personalDetails.currentWeight),
          age: formatValue(personalDetails.age),
          height: formatValue(personalDetails.height),
        });
      },
      (error) => console.log("Profile error:", error)
    );

    return unsubscribe;
  }, [user]);

  const displayName = user?.displayName?.trim() || "Your Name";

  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  const showComingSoon = (title: string) => {
    Alert.alert(title, "This section is coming soon.");
  };

  
const handleLogout = () => {
    Alert.alert(
      "Log Out",
      "Are you sure you want to log out?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Log Out",
          style: "destructive",
          onPress: async () => {
            try {
              await signOut(auth);
            } catch (error) {
              console.log("Logout error:", error);
              Alert.alert(
                "Logout Failed",
                "Unable to log out. Please try again."
              );
            }
          },
        },
      ]
    );
  };
  

  const statItems = [
    { label: "Weight", value: stats.weight, unit: "kg" },
    { label: "Age", value: stats.age, unit: "Year" },
    { label: "Height", value: stats.height, unit: "cm" },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: insets.top + 8,
          paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 75,
        }}
      >
        <View style={styles.header}>
          <View style={styles.headerButtonPlaceholder} />

          <Text style={styles.headerTitle}>Profile</Text>

          <View style={styles.headerButtonPlaceholder} />
        </View>

        <View style={styles.profileBlock}>
          <View style={styles.avatarRing}>
            <LinearGradient
              colors={[PRIMARY, SECONDARY]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.avatar}
            >
              <Text style={styles.avatarText}>{initials || "?"}</Text>
            </LinearGradient>
          </View>

          <Text style={styles.name}>{displayName}</Text>
        </View>

        <View style={styles.statsCard}>
          {statItems.map((item, index) => (
            <React.Fragment key={item.label}>
              {index > 0 && (
                <ChevronsRight
                  size={19}
                  color="#A9B0E6"
                  strokeWidth={2.4}
                  style={styles.statArrow}
                />
              )}

              <View style={styles.statItem}>
                <Text style={styles.statLabel}>{item.label}</Text>

                <View style={styles.statValueRow}>
                  <Text style={styles.statValue}>{item.value}</Text>
                  <Text style={styles.statUnit}>{item.unit}</Text>
                </View>
              </View>
            </React.Fragment>
          ))}
        </View>

        <View style={styles.menu}>
          {menuItems.map(({ id, title, Icon }) => (
            <Pressable
              key={id}
              onPress={() => {
                if (id === "personal") {
                  navigation.navigate("EditPersonalDetails");
                } else if (id === "activity") {
                  navigation.navigate("EditActivityLevel");
                } else if (id === "goal") {
                  navigation.navigate("EditGoalSetting");
                } else if (id === "manage") {
                  navigation.navigate("ManageAccount");
                } else {
                  showComingSoon(title);
                }
              }}
              style={({ pressed }) => [
                styles.menuRow,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.menuIcon}>
                <Icon size={19} color={PRIMARY} strokeWidth={2.2} />
              </View>

              <Text style={styles.menuTitle}>{title}</Text>

              <ChevronsRight size={19} color="#A9B0E6" strokeWidth={2.4} />
            </Pressable>
          ))}

          <Pressable
            onPress={handleLogout}
            style={({ pressed }) => [
              styles.menuRow,
              styles.logoutRow,
              pressed && styles.pressed,
            ]}
          >
            <View style={[styles.menuIcon, styles.logoutIcon]}>
              <LogOut size={19} color="#D92D3E" strokeWidth={2.4} />
            </View>

            <Text style={[styles.menuTitle, styles.logoutText]}>Log Out</Text>

            <ChevronsRight size={19} color="#D92D3E" strokeWidth={2.4} />
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },

  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.985 }],
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },

  headerButtonPlaceholder: {
    width: 44,
    height: 44,
  },

  headerTitle: {
    fontSize: 21,
    fontFamily: "Outfit_700Bold",
    color: TEXT_DARK,
  },

  profileBlock: {
    alignItems: "center",
    marginTop: 18,
  },

  avatarRing: {
    width: 116,
    height: 116,
    borderRadius: 58,
    padding: 4,
    backgroundColor: "#FFFFFF",
    shadowColor: "#4A55D6",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
    elevation: 6,
  },

  avatar: {
    flex: 1,
    borderRadius: 54,
    alignItems: "center",
    justifyContent: "center",
  },

  avatarText: {
    fontSize: 35,
    fontFamily: "Outfit_700Bold",
    color: "#FFFFFF",
  },

  name: {
    fontSize: 22,
    fontFamily: "Outfit_700Bold",
    color: TEXT_DARK,
    marginTop: 12,
  },

  statsCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: 20,
    marginTop: 22,
    paddingVertical: 18,
    paddingHorizontal: 22,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    shadowColor: "#66709A",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },

  statItem: {
    alignItems: "center",
  },

  statArrow: {
    marginTop: 14,
  },

  statLabel: {
    fontSize: 13,
    fontFamily: "Outfit_500Medium",
    color: TEXT_MUTED,
  },

  statValueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 3,
    marginTop: 4,
  },

  statValue: {
    fontSize: 22,
    fontFamily: "Outfit_700Bold",
    color: TEXT_DARK,
  },

  statUnit: {
    fontSize: 13,
    fontFamily: "Outfit_500Medium",
    color: TEXT_MUTED,
  },

  menu: {
    marginHorizontal: 20,
    marginTop: 22,
    gap: 13,
  },

  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    height: 64,
    paddingHorizontal: 15,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    shadowColor: "#66709A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 9,
    elevation: 3,
  },

  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#EEF0FF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },

  menuTitle: {
    flex: 1,
    fontSize: 16,
    fontFamily: "Outfit_600SemiBold",
    color: TEXT_DARK,
  },

  logoutRow: {
    marginTop: 7,
    backgroundColor: "#FFFFFF",
  },

  logoutIcon: {
    backgroundColor: "#FFE0E4",
  },

  logoutText: {
    color: "#D92D3E",
    fontFamily: "Outfit_700Bold",
  },
});
