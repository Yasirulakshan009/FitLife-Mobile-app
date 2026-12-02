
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
  createUserWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";

import GlassInput from "../../components/common/GlassInput";
import GlassButton from "../../components/common/GlassButton";
import { Typography } from "../../theme/typography";
import { useNavigation } from "@react-navigation/native";
import { auth } from "../../services/firebase/firebaseConfig";

export default function RegisterScreen() {
  const navigation = useNavigation<any>();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      Alert.alert("Missing Details", "Please fill in all fields.");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Password Error", "Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      Alert.alert(
        "Weak Password",
        "Password must contain at least 6 characters."
      );
      return;
    }

    try {
      setLoading(true);

      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      await updateProfile(userCredential.user, {
        displayName: name.trim(),
      });

      Alert.alert(
        "Registration Successful!",
        "Your FitLife account has been created.",
        [
          {
            text: "Continue",
            onPress: () => {
              setName("");
              setEmail("");
              setPassword("");
              setConfirmPassword("");
      
              navigation.navigate("Login");
            },
          },
        ]
      );

      setName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");

    } catch (error: any) {
      let message = "Something went wrong. Please try again.";

      if (error.code === "auth/email-already-in-use") {
        message = "This email address is already registered.";
      } else if (error.code === "auth/invalid-email") {
        message = "Please enter a valid email address.";
      } else if (error.code === "auth/weak-password") {
        message = "Please choose a stronger password.";
      } else if (error.code === "auth/network-request-failed") {
        message = "Please check your internet connection.";
      }

      Alert.alert("Registration Failed", message);

    } finally {
      setLoading(false);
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
            title={loading ? "Creating Account..." : "Create Account"}
            onPress={handleRegister}
            disabled={loading}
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
