import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  ScrollView,
  Pressable,
} from "react-native";

import GlassInput from "../../components/common/GlassInput";
import GlassButton from "../../components/common/GlassButton";
import { Typography } from "../../theme/typography";
import { useNavigation } from "@react-navigation/native";

export default function RegisterScreen() {
  const navigation = useNavigation<any>();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.logo}>
          Fit<Text style={styles.green}>Life</Text>
        </Text>

        <Text style={styles.title}>Create Account</Text>

        <Text style={styles.description}>
          Start your journey towards a healthier you.
        </Text>

        <View style={styles.form}>
          <GlassInput
            label="Full Name"
            placeholder="Enter your full name"
            value={name}
            onChangeText={setName}
          />

          <GlassInput
            label="Email Address"
            placeholder="Enter your email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
          />

          <GlassInput
            label="Password"
            placeholder="Create a password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <GlassInput
            label="Confirm Password"
            placeholder="Re-enter your password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
          />

          <GlassButton
            title="Create Account"
            onPress={() => {}}
          />
        </View>

        <Pressable style={styles.loginLink}>
        <Text style={styles.loginText}>
            Already have an account?{" "}
            <Text
                style={styles.green}
                onPress={() => navigation.navigate("Login")}
            >
                Login
            </Text>
        </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#101713",
  },

  content: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 28,
    paddingVertical: 40,
  },

  logo: {
    fontSize: 36,
    fontWeight: "800",
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: 35,
  },

  green: {
    color: "#4ADE80",
    fontWeight: "700",
  },

  title: {
    ...Typography.heading,
    color: "#FFFFFF",
    textAlign: "center",
  },

  description: {
    ...Typography.body,
    color: "#A0ADA3",
    textAlign: "center",
    marginTop: 10,
  },

  form: {
    gap: 18,
    marginTop: 30,
  },

  loginLink: {
    marginTop: 28,
    alignItems: "center",
  },

  loginText: {
    color: "#A0ADA3",
    fontSize: 14,
  },
});
