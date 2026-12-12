import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  TextInput,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";

import {
  ArrowLeft,
  Mail,
  Lock,
  Trash2,
  Eye,
  EyeOff,
  ShieldCheck,
} from "lucide-react-native";

import { useNavigation } from "@react-navigation/native";

import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  updateEmail,
  updatePassword,
  deleteUser,
} from "firebase/auth";

import {
  doc,
  deleteDoc,
  collection,
  getDocs,
  writeBatch,
} from "firebase/firestore";
import { auth, db } from "../../services/firebase/firebaseConfig";
import { Colors } from "../../theme/colors";

type UserSubcollection = "meals" | "foods" | "waterIntake" | "bodyMeasurements";

const deleteUserSubcollection = async (
  uid: string,
  subcollection: UserSubcollection
) => {
  const snapshot = await getDocs(collection(db, "users", uid, subcollection));

  const documents = snapshot.docs;

  for (let index = 0; index < documents.length; index += 500) {
    const batch = writeBatch(db);

    const chunk = documents.slice(index, index + 500);

    chunk.forEach((document) => {
      batch.delete(document.ref);
    });

    await batch.commit();
  }
};

type PasswordInputProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  visible: boolean;
  onToggle: () => void;
  placeholder: string;
};

type ActionButtonProps = {
  title: string;
  action: () => void;
  color?: "blue" | "red";
  loading: boolean;
};

const PasswordInput = ({
  label,
  value,
  onChangeText,
  visible,
  onToggle,
  placeholder,
}: PasswordInputProps) => (
  <View style={styles.inputGroup}>
    <Text style={styles.inputLabel}>{label}</Text>

    <View style={styles.inputContainer}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={!visible}
        placeholder={placeholder}
        placeholderTextColor="#9296AA"
        style={styles.input}
        autoCapitalize="none"
        autoCorrect={false}
      />

      <Pressable onPress={onToggle} style={styles.eyeButton}>
        {visible ? (
          <EyeOff size={19} color="#858BA1" />
        ) : (
          <Eye size={19} color="#858BA1" />
        )}
      </Pressable>
    </View>
  </View>
);

const ActionButton = ({
  title,
  action,
  color = "blue",
  loading,
}: ActionButtonProps) => (
  <Pressable
    onPress={action}
    disabled={loading}
    style={({ pressed }) => [
      styles.actionButton,
      pressed && { opacity: 0.85 },
      loading && { opacity: 0.7 },
    ]}
  >
    <LinearGradient
      colors={color === "red" ? ["#F0788D", "#D94B69"] : ["#5965E8", "#414CC7"]}
      style={styles.actionGradient}
    >
      {loading ? (
        <ActivityIndicator color="#FFFFFF" />
      ) : (
        <Text style={styles.actionButtonText}>{title}</Text>
      )}
    </LinearGradient>
  </Pressable>
);

const ManageAccountScreen = () => {
  const navigation = useNavigation<any>();

  const [currentEmail, setCurrentEmail] = useState("");

  const [newEmail, setNewEmail] = useState("");
  const [emailPassword, setEmailPassword] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [deletePassword, setDeletePassword] = useState("");

  const [showEmailPassword, setShowEmailPassword] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showDeletePassword, setShowDeletePassword] = useState(false);

  const [loadingAction, setLoadingAction] = useState<
    "email" | "password" | "delete" | null
  >(null);

  useEffect(() => {
    const user = auth.currentUser;

    if (user?.email) {
      setCurrentEmail(user.email);
    }
  }, []);

  const getCurrentUser = () => {
    const user = auth.currentUser;

    if (!user || !user.email) {
      Alert.alert("Account Error", "Please sign in again.");
      return null;
    }

    return user;
  };

  const reauthenticate = async (password: string) => {
    const user = getCurrentUser();

    if (!user || !user.email) {
      throw new Error("Please sign in again.");
    }

    const credential = EmailAuthProvider.credential(user.email, password);

    await reauthenticateWithCredential(user, credential);

    return user;
  };

  const handleChangeEmail = async () => {
    const user = getCurrentUser();

    if (!user) return;

    const trimmedEmail = newEmail.trim().toLowerCase();

    if (!trimmedEmail) {
      Alert.alert("Missing Email", "Please enter your new email address.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(trimmedEmail)) {
      Alert.alert("Invalid Email", "Please enter a valid email address.");
      return;
    }

    if (trimmedEmail === user.email?.toLowerCase()) {
      Alert.alert("Same Email", "This is already your current email.");
      return;
    }

    if (!emailPassword) {
      Alert.alert("Password Required", "Enter your current password.");
      return;
    }

    setLoadingAction("email");

    try {
      const verifiedUser = await reauthenticate(emailPassword);

      if (!verifiedUser) return;

      await updateEmail(verifiedUser, trimmedEmail);

      setCurrentEmail(trimmedEmail);
      setNewEmail("");
      setEmailPassword("");

      Alert.alert("Success", "Your email address has been updated.");
    } catch (error: any) {
      console.log("Email update error:", error);

      if (
        error.code === "auth/wrong-password" ||
        error.code === "auth/invalid-credential"
      ) {
        Alert.alert(
          "Incorrect Password",
          "Your current password is incorrect."
        );
      } else if (error.code === "auth/email-already-in-use") {
        Alert.alert(
          "Email Already Used",
          "This email belongs to another account."
        );
      } else if (error.code === "auth/invalid-email") {
        Alert.alert("Invalid Email", "Please enter a valid email address.");
      } else {
        Alert.alert("Error", error.message || "Unable to update email.");
      }
    } finally {
      setLoadingAction(null);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert("Missing Details", "Please fill in all password fields.");
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert(
        "Weak Password",
        "Your new password must contain at least 6 characters."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert("Password Mismatch", "Your new passwords do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      Alert.alert("Same Password", "Please choose a different password.");
      return;
    }

    setLoadingAction("password");

    try {
      const user = await reauthenticate(currentPassword);

      if (!user) return;

      await updatePassword(user, newPassword);

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      Alert.alert("Success", "Your password has been changed.");
    } catch (error: any) {
      console.log("Password update error:", error);

      if (
        error.code === "auth/wrong-password" ||
        error.code === "auth/invalid-credential"
      ) {
        Alert.alert(
          "Incorrect Password",
          "Your current password is incorrect."
        );
      } else if (error.code === "auth/weak-password") {
        Alert.alert("Weak Password", "Please choose a stronger password.");
      } else {
        Alert.alert("Error", error.message || "Unable to change password.");
      }
    } finally {
      setLoadingAction(null);
    }
  };

  const performAccountDeletion = async () => {
    const user = auth.currentUser;

    if (!user) {
      Alert.alert("Error", "Please sign in again.");
      return;
    }

    setLoadingAction("delete");

    try {
      const verifiedUser = await reauthenticate(deletePassword);

      if (!verifiedUser) return;

      const uid = verifiedUser.uid;

      await deleteUserSubcollection(uid, "meals");

      await deleteUserSubcollection(uid, "foods");

      await deleteUserSubcollection(uid, "waterIntake");

      await deleteUserSubcollection(uid, "bodyMeasurements");

      await deleteDoc(doc(db, "users", uid));

      await deleteUser(verifiedUser);

      setDeletePassword("");

      Alert.alert(
        "Account Deleted",
        "Your account and all associated data have been permanently deleted."
      );
    } catch (error: any) {
      console.log("Account deletion error:", error);

      if (
        error.code === "auth/wrong-password" ||
        error.code === "auth/invalid-credential"
      ) {
        Alert.alert(
          "Incorrect Password",
          "Your current password is incorrect."
        );
      } else if (error.code === "auth/requires-recent-login") {
        Alert.alert(
          "Please Sign In Again",
          "For security, sign in again before deleting your account."
        );
      } else {
        Alert.alert("Error", error.message || "Unable to delete your account.");
      }
    } finally {
      setLoadingAction(null);
    }
  };

  const confirmDeleteAccount = () => {
    if (!deletePassword) {
      Alert.alert(
        "Password Required",
        "Enter your current password to continue."
      );
      return;
    }

    Alert.alert(
      "Delete Account?",
      "This action is permanent. Your account and profile data will be deleted. Are you sure you want to continue?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete Account",
          style: "destructive",
          onPress: performAccountDeletion,
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.topBar}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <ArrowLeft size={23} color="#25264A" />
        </Pressable>

        <Text style={styles.headerTitle}>Manage Account</Text>

        <View style={styles.headerSpace} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.introSection}>
            <View style={styles.introIcon}>
              <ShieldCheck size={26} color="#4A55D6" />
            </View>

            <Text style={styles.heading}>Account Security</Text>

            <Text style={styles.subHeading}>
              Manage your email, password and account settings securely.
            </Text>
          </View>

          <View style={styles.currentEmailCard}>
            <View style={styles.smallIcon}>
              <Mail size={20} color="#5965D8" />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.currentEmailLabel}>Current Email</Text>
              <Text style={styles.currentEmailText}>
                {currentEmail || "Not available"}
              </Text>
            </View>
          </View>

          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIcon}>
                <Mail size={21} color="#5965D8" />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.sectionTitle}>Change Email</Text>
                <Text style={styles.sectionSubtitle}>
                  Update your account email address.
                </Text>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>New Email Address</Text>

              <View style={styles.inputContainer}>
                <TextInput
                  value={newEmail}
                  onChangeText={setNewEmail}
                  placeholder="Enter new email"
                  placeholderTextColor="#9296AA"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={styles.input}
                />
              </View>
            </View>

            <PasswordInput
              label="Current Password"
              value={emailPassword}
              onChangeText={setEmailPassword}
              visible={showEmailPassword}
              onToggle={() => setShowEmailPassword(!showEmailPassword)}
              placeholder="Enter current password"
            />

            <ActionButton
              title="Update Email"
              action={handleChangeEmail}
              loading={loadingAction === "email"}
            />
          </View>

          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View
                style={[styles.sectionIcon, { backgroundColor: "#FFF0F5" }]}
              >
                <Lock size={21} color="#E879A0" />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.sectionTitle}>Change Password</Text>
                <Text style={styles.sectionSubtitle}>
                  Create a new password for your account.
                </Text>
              </View>
            </View>

            <PasswordInput
              label="Current Password"
              value={currentPassword}
              onChangeText={setCurrentPassword}
              visible={showCurrentPassword}
              onToggle={() => setShowCurrentPassword(!showCurrentPassword)}
              placeholder="Enter current password"
            />

            <PasswordInput
              label="New Password"
              value={newPassword}
              onChangeText={setNewPassword}
              visible={showNewPassword}
              onToggle={() => setShowNewPassword(!showNewPassword)}
              placeholder="Enter new password"
            />

            <PasswordInput
              label="Confirm New Password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              visible={showConfirmPassword}
              onToggle={() => setShowConfirmPassword(!showConfirmPassword)}
              placeholder="Confirm new password"
            />

            <Text style={styles.helperText}>
              Password must contain at least 6 characters.
            </Text>

            <ActionButton
              title="Update Password"
              action={handleChangePassword}
              loading={loadingAction === "password"}
            />
          </View>

          <View style={styles.deleteCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.deleteIcon}>
                <Trash2 size={21} color="#DF5570" />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.deleteTitle}>Delete Account</Text>
                <Text style={styles.sectionSubtitle}>
                  Permanently remove your FitLife account.
                </Text>
              </View>
            </View>

            <Text style={styles.deleteWarning}>
              This action cannot be undone. Your profile, saved meals, foods,
              water intake, body measurements and sign-in account will be
              permanently deleted.
            </Text>

            <PasswordInput
              label="Current Password"
              value={deletePassword}
              onChangeText={setDeletePassword}
              visible={showDeletePassword}
              onToggle={() => setShowDeletePassword(!showDeletePassword)}
              placeholder="Enter current password"
            />

            <ActionButton
              title="Delete My Account"
              action={confirmDeleteAccount}
              color="red"
              loading={loadingAction === "delete"}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ManageAccountScreen;


const styles = StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: Colors.light.background,
    },
  
    topBar: {
      height: 58,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 20,
    },
  
    backButton: {
      width: 42,
      height: 42,
      borderRadius: 14,
      backgroundColor: "#FFFFFF",
      alignItems: "center",
      justifyContent: "center",
      elevation: 3,
    },
  
    headerTitle: {
      fontFamily: "Outfit_700Bold",
      fontSize: 21,
      color: "#20213F",
    },
  
    headerSpace: {
      width: 42,
    },
  
    scrollContent: {
      paddingHorizontal: 22,
      paddingTop: 18,
      paddingBottom: 40,
    },
  
    introSection: {
      alignItems: "center",
      marginBottom: 24,
    },
  
    introIcon: {
      width: 54,
      height: 54,
      borderRadius: 18,
      backgroundColor: "#EEF0FF",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 12,
    },
  
    heading: {
      fontFamily: "Outfit_700Bold",
      fontSize: 28,
      color: "#20213F",
    },
  
    subHeading: {
      fontFamily: "Outfit_500Medium",
      fontSize: 15,
      color: "#71809B",
      textAlign: "center",
      lineHeight: 23,
      marginTop: 7,
    },
  
    currentEmailCard: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: "#FFFFFF",
      borderRadius: 16,
      padding: 16,
      marginBottom: 20,
      gap: 13,
      elevation: 2,
    },
  
    smallIcon: {
      width: 42,
      height: 42,
      borderRadius: 13,
      backgroundColor: "#EEF0FF",
      alignItems: "center",
      justifyContent: "center",
    },
  
    currentEmailLabel: {
      fontFamily: "Outfit_600SemiBold",
      fontSize: 14,
      color: "#858BA1",
    },
  
    currentEmailText: {
      fontFamily: "Outfit_700Bold",
      fontSize: 16,
      color: "#292A49",
      marginTop: 4,
    },
  
    sectionCard: {
      backgroundColor: "#FFFFFF",
      borderRadius: 19,
      padding: 17,
      marginBottom: 20,
      borderWidth: 1,
      borderColor: "#ECEEFA",
      elevation: 2,
    },
  
    sectionHeader: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 19,
      gap: 12,
    },
  
    sectionIcon: {
      width: 43,
      height: 43,
      borderRadius: 14,
      backgroundColor: "#EEF0FF",
      alignItems: "center",
      justifyContent: "center",
    },
  
    sectionTitle: {
      fontFamily: "Outfit_700Bold",
      fontSize: 19,
      color: "#25264A",
    },
  
    sectionSubtitle: {
      fontFamily: "Outfit_500Medium",
      fontSize: 14,
      color: "#858BA1",
      marginTop: 4,
      lineHeight: 20,
    },
  
    inputGroup: {
      marginBottom: 17,
    },
  
    inputLabel: {
      fontFamily: "Outfit_600SemiBold",
      fontSize: 15,
      color: "#424462",
      marginBottom: 8,
    },
  
    inputContainer: {
      height: 55,
      borderRadius: 13,
      borderWidth: 1,
      borderColor: "#E0E3F2",
      backgroundColor: "#FAFAFE",
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 14,
    },
  
    input: {
      flex: 1,
      fontFamily: "Outfit_500Medium",
      fontSize: 16,
      color: "#25264A",
      paddingVertical: 0,
    },
  
    eyeButton: {
      padding: 5,
    },
  
    helperText: {
      fontFamily: "Outfit_500Medium",
      fontSize: 13,
      color: "#9296AA",
      marginTop: -7,
      marginBottom: 17,
    },
  
    actionButton: {
      borderRadius: 13,
      overflow: "hidden",
      marginTop: 4,
    },
  
    actionGradient: {
      height: 53,
      alignItems: "center",
      justifyContent: "center",
    },
  
    actionButtonText: {
      fontFamily: "Outfit_700Bold",
      fontSize: 17,
      color: "#FFFFFF",
    },
  
    deleteCard: {
      backgroundColor: "#FFFFFF",
      borderRadius: 19,
      padding: 17,
      borderWidth: 1,
      borderColor: "#F5DCE2",
      marginBottom: 15,
      elevation: 2,
    },
  
    deleteIcon: {
      width: 43,
      height: 43,
      borderRadius: 14,
      backgroundColor: "#FFF0F2",
      alignItems: "center",
      justifyContent: "center",
    },
  
    deleteTitle: {
      fontFamily: "Outfit_700Bold",
      fontSize: 19,
      color: "#D94B69",
    },
  
    deleteWarning: {
      fontFamily: "Outfit_500Medium",
      fontSize: 14,
      color: "#A16C78",
      lineHeight: 22,
      backgroundColor: "#FFF5F6",
      padding: 13,
      borderRadius: 11,
      marginBottom: 17,
    },
  });
  
