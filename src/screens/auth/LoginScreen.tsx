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

export default function LoginScreen() {
  const navigation = useNavigation<any>();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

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

        <Text style={styles.title}>Welcome Back!</Text>

        <Text style={styles.description}>
          Login to continue your fitness journey.
        </Text>

        <View style={styles.form}>
          <GlassInput
            label="Email Address"
            placeholder="Enter your email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
          />

          <GlassInput
            label="Password"
            placeholder="Enter your password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

            <Pressable
            style={styles.forgotPassword}
            onPress={() => {}}
            >
            <Text style={styles.forgotPasswordText}>
                Forgot Password?
            </Text>
            </Pressable>

          <GlassButton
            title="Login"
            onPress={() => {}}
          />
        </View>

        <Text style={styles.registerText}>
            Don't have an account?{" "}
            <Text
                style={styles.green}
                onPress={() => navigation.navigate("Register")}
            >
                Register
            </Text>
        </Text>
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
    marginBottom: 55,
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
    gap: 20,
    marginTop: 35,
  },
  registerText: {
    color: "#A0ADA3",
    textAlign: "center",
    marginTop: 30,
    fontSize: 14,
  },
  forgotPassword: {
    alignSelf: "flex-end",
    marginTop: -8,
  },
  
  forgotPasswordText: {
    color: "#4ADE80",
    fontSize: 13,
    fontWeight: "600",
  },
});
