
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  ScrollView,
  Pressable,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

import {
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from "firebase/auth";

import GlassInput from "../../components/common/GlassInput";
import GlassButton from "../../components/common/GlassButton";
import { Typography } from "../../theme/typography";
import { useNavigation } from "@react-navigation/native";
import { auth } from "../../services/firebase/firebaseConfig";

export default function LoginScreen() {
  const navigation = useNavigation<any>();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert("Missing Details", "Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      Alert.alert(
        "Login Successful!",
        "Welcome back to FitLife."
      );

    } catch (error: any) {
      let message = "Something went wrong. Please try again.";

      if (
        error.code === "auth/invalid-credential" ||
        error.code === "auth/wrong-password" ||
        error.code === "auth/user-not-found"
      ) {
        message = "Invalid email or password.";
      } else if (error.code === "auth/invalid-email") {
        message = "Please enter a valid email address.";
      } else if (error.code === "auth/network-request-failed") {
        message = "Please check your internet connection.";
      } else if (error.code === "auth/too-many-requests") {
        message = "Too many attempts. Please try again later.";
      }

      Alert.alert("Login Failed", message);

    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      Alert.alert(
        "Enter Email",
        "Please enter your email address first."
      );
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email.trim());

      Alert.alert(
        "Password Reset Email Sent",
        "Please check your email for the password reset link."
      );

    } catch (error: any) {
      let message = "Unable to send password reset email.";

      if (error.code === "auth/invalid-email") {
        message = "Please enter a valid email address.";
      } else if (error.code === "auth/user-not-found") {
        message = "No account found with this email address.";
      }

      Alert.alert("Password Reset Failed", message);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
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
            onPress={handleForgotPassword}
          >
            <Text style={styles.forgotPasswordText}>
              Forgot Password?
            </Text>
          </Pressable>

          <GlassButton
            title={loading ? "Logging In..." : "Login"}
            onPress={handleLogin}
            disabled={loading}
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
    </KeyboardAvoidingView>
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
