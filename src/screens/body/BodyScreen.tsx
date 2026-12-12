import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  StatusBar,
  Image,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ImageSourcePropType,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  X,
  Check,
  Ruler,
  TrendingUp,
  Activity,
  Pencil,
  Save,
  History,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  CalendarDays,
  ChevronRight,
} from "lucide-react-native";
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";
import { useNavigation, useRoute } from "@react-navigation/native";

import { auth, db } from "../../services/firebase/firebaseConfig";
import { Colors } from "../../theme/colors";
import GlassCard from "../../components/cards/GlassCard";

type Gender = "Male" | "Female";

type Measurement = {
  id: string;
  title: string;
  subtitle: string;
  unit: string;
};

type LabelConfig = {
  id: string;
  title: string;
  side: "left" | "right";
  labelY: number;
  labelX: number;
  lineOffset: number;
  lineGap: number;
};

type DotPoint = {
  x: number;
  y: number;
};

type BodyRecord = {
  id: string;
  gender?: Gender;
  weight?: string;
  height?: string;
  biceps?: string;
  chest?: string;
  waist?: string;
  hips?: string;
  thighs?: string;
  calves?: string;
  shoulders?: string;
  recordedAt?: any;
};

const PRIMARY = "#4A55D6";
const DARK = "#20233A";
const MUTED = "#747B93";
const SUCCESS = "#279B78";
const DANGER = "#D96B79";

const LABEL_HEIGHT = 44;
const DEFAULT_LABEL_WIDTH = 70;
const DOT_SIZE = 10;

const maleAvatar: ImageSourcePropType = require("../../assets/images/male-avatar.webp");
const femaleAvatar: ImageSourcePropType = require("../../assets/images/female-avatar.webp");

const measurements: Measurement[] = [
  { id: "biceps", title: "Biceps", subtitle: "Upper arm", unit: "cm" },
  { id: "chest", title: "Chest", subtitle: "Chest circumference", unit: "cm" },
  { id: "waist", title: "Waist", subtitle: "Waist circumference", unit: "cm" },
  { id: "hips", title: "Hips", subtitle: "Hip circumference", unit: "cm" },
  { id: "thighs", title: "Thighs", subtitle: "Upper leg", unit: "cm" },
  { id: "calves", title: "Calves", subtitle: "Lower leg", unit: "cm" },
  {
    id: "shoulders",
    title: "Shoulders",
    subtitle: "Shoulder width",
    unit: "cm",
  },
];

const avatarLabels: LabelConfig[] = [
  {
    id: "chest",
    title: "Chest",
    side: "left",
    labelY: 0.15,
    labelX: 10,
    lineOffset: 0,
    lineGap: 4,
  },
  {
    id: "biceps",
    title: "Biceps",
    side: "left",
    labelY: 0.32,
    labelX: 10,
    lineOffset: 0,
    lineGap: 4,
  },
  {
    id: "hips",
    title: "Hips",
    side: "left",
    labelY: 0.52,
    labelX: 10,
    lineOffset: 0,
    lineGap: 4,
  },
  {
    id: "shoulders",
    title: "Shoulders",
    side: "right",
    labelY: 0.14,
    labelX: 10,
    lineOffset: 0,
    lineGap: 4,
  },
  {
    id: "waist",
    title: "Waist",
    side: "right",
    labelY: 0.36,
    labelX: 10,
    lineOffset: 0,
    lineGap: 4,
  },
  {
    id: "thighs",
    title: "Thighs",
    side: "right",
    labelY: 0.58,
    labelX: 10,
    lineOffset: 0,
    lineGap: 4,
  },
  {
    id: "calves",
    title: "Calves",
    side: "right",
    labelY: 0.78,
    labelX: 10,
    lineOffset: 0,
    lineGap: 4,
  },
];

const dotPoints: Record<Gender, Record<string, DotPoint>> = {
  Male: {
    shoulders: { x: 0.635, y: 0.178 },
    chest: { x: 0.42, y: 0.2 },
    biceps: { x: 0.33, y: 0.27 },
    waist: { x: 0.593, y: 0.35 },
    hips: { x: 0.4, y: 0.42 },
    thighs: { x: 0.594, y: 0.528 },
    calves: { x: 0.606, y: 0.73 },
  },
  Female: {
    shoulders: { x: 0.63, y: 0.19 },
    chest: { x: 0.43, y: 0.235 },
    biceps: { x: 0.35, y: 0.29 },
    waist: { x: 0.574, y: 0.351 },
    hips: { x: 0.386, y: 0.446 },
    thighs: { x: 0.594, y: 0.567 },
    calves: { x: 0.608, y: 0.747 },
  },
};

const avatarTransform: Record<Gender, { scale: number; translateY: number }> = {
  Male: { scale: 1.1, translateY: 10 },
  Female: { scale: 1.05, translateY: -4 },
};

const comparisonItems = [
  { id: "weight", title: "Weight", unit: "kg" },
  { id: "chest", title: "Chest", unit: "cm" },
  { id: "waist", title: "Waist", unit: "cm" },
  { id: "hips", title: "Hips", unit: "cm" },
  { id: "biceps", title: "Biceps", unit: "cm" },
  { id: "thighs", title: "Thighs", unit: "cm" },
  { id: "calves", title: "Calves", unit: "cm" },
  { id: "shoulders", title: "Shoulders", unit: "cm" },
];

const emptyMeasurements: Record<string, string> = {
  biceps: "",
  chest: "",
  waist: "",
  hips: "",
  thighs: "",
  calves: "",
  shoulders: "",
};

const formatDate = (timestamp: any) => {
  if (!timestamp) return "Date unavailable";

  const date =
    typeof timestamp.toDate === "function"
      ? timestamp.toDate()
      : new Date(timestamp);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export default function BodyScreen() {
  const insets = useSafeAreaInsets();

  const route = useRoute<any>();
  const navigation = useNavigation<any>();

  const [gender, setGender] = useState<Gender>("Male");
  const [weight, setWeight] = useState("--");
  const [height, setHeight] = useState("--");

  const [areaSize, setAreaSize] = useState({
    width: 0,
    height: 0,
  });

  const [labelWidths, setLabelWidths] = useState<Record<string, number>>({});

  const [measurementValues, setMeasurementValues] =
    useState<Record<string, string>>(emptyMeasurements);

  const [savedMeasurementValues, setSavedMeasurementValues] =
    useState<Record<string, string>>(emptyMeasurements);

  const [records, setRecords] = useState<BodyRecord[]>([]);
  const [selectedMeasurement, setSelectedMeasurement] =
    useState<Measurement | null>(null);

  const [inputValue, setInputValue] = useState("");
  const [saving, setSaving] = useState(false);
  const [historyVisible, setHistoryVisible] = useState(false);

  useEffect(() => {
    if (route.params?.openHistory) {
      setHistoryVisible(true);

      navigation.setParams({
        openHistory: false,
      });
    }
  }, [route.params?.openHistory, route.params?.requestId, navigation]);

  const hasUnsavedChanges = measurements.some(
    (item) =>
      (measurementValues[item.id] ?? "") !==
      (savedMeasurementValues[item.id] ?? "")
  );

  useEffect(() => {
    const user = auth.currentUser;

    if (!user) return;

    const profileUnsubscribe = onSnapshot(
      doc(db, "users", user.uid),
      (snapshot) => {
        if (!snapshot.exists()) return;

        const details = snapshot.data().personalDetails ?? {};

        if (details.gender === "Male" || details.gender === "Female") {
          setGender(details.gender);
        }

        const currentWeight = details.currentWeight ?? details.weight;

        setWeight(currentWeight != null ? String(currentWeight) : "--");
        setHeight(details.height != null ? String(details.height) : "--");
      },
      (error) => {
        console.log("Body profile error:", error);
      }
    );

    return profileUnsubscribe;
  }, []);

  useEffect(() => {
    const user = auth.currentUser;

    if (!user) return;

    const recordsRef = collection(db, "users", user.uid, "bodyMeasurements");
    const recordsQuery = query(recordsRef, orderBy("recordedAt", "desc"));

    const unsubscribe = onSnapshot(
      recordsQuery,
      (snapshot) => {
        const fetchedRecords: BodyRecord[] = snapshot.docs.map((document) => ({
          id: document.id,
          ...document.data(),
        }));

        setRecords(fetchedRecords);

        if (fetchedRecords.length > 0) {
          const latest = fetchedRecords[0];

          const latestMeasurements = {
            biceps: latest.biceps ?? "",
            chest: latest.chest ?? "",
            waist: latest.waist ?? "",
            hips: latest.hips ?? "",
            thighs: latest.thighs ?? "",
            calves: latest.calves ?? "",
            shoulders: latest.shoulders ?? "",
          };

          setSavedMeasurementValues(latestMeasurements);
          setMeasurementValues(latestMeasurements);
        } else {
          setSavedMeasurementValues(emptyMeasurements);
        }
      },
      (error) => {
        console.log("Measurement history error:", error);
      }
    );

    return unsubscribe;
  }, []);

  const avatarImage = gender === "Male" ? maleAvatar : femaleAvatar;
  const currentTransform = avatarTransform[gender];

  const openMeasurement = (item: Measurement) => {
    setSelectedMeasurement(item);
    setInputValue(measurementValues[item.id] ?? "");
  };

  const openMeasurementById = (id: string) => {
    const item = measurements.find((measurement) => measurement.id === id);

    if (item) openMeasurement(item);
  };

  const closeMeasurement = () => {
    setSelectedMeasurement(null);
    setInputValue("");
  };

  const saveMeasurement = () => {
    if (!selectedMeasurement) return;

    const trimmedValue = inputValue.trim();

    if (trimmedValue && !Number.isFinite(Number(trimmedValue))) {
      Alert.alert("Invalid value", "Please enter a valid number.");
      return;
    }

    if (trimmedValue && Number(trimmedValue) <= 0) {
      Alert.alert("Invalid value", "Please enter a value greater than zero.");
      return;
    }

    setMeasurementValues((previous) => ({
      ...previous,
      [selectedMeasurement.id]: trimmedValue,
    }));

    closeMeasurement();
  };

  const getMeasurementValue = (id: string) => {
    return measurementValues[id] || "--";
  };

  const updateLabelWidth = (id: string, measuredWidth: number) => {
    setLabelWidths((previous) =>
      Math.abs((previous[id] ?? 0) - measuredWidth) < 0.5
        ? previous
        : { ...previous, [id]: measuredWidth }
    );
  };

  const saveProgress = async () => {
    const user = auth.currentUser;

    if (!user) {
      Alert.alert("Not signed in", "Please sign in to save your progress.");
      return;
    }

    if (!hasUnsavedChanges) return;

    const hasMeasurements = Object.values(measurementValues).some(
      (value) => value.trim() !== ""
    );

    if (!hasMeasurements && weight === "--") {
      Alert.alert(
        "No measurements",
        "Please enter at least one body measurement before saving."
      );
      return;
    }

    try {
      setSaving(true);

      await addDoc(collection(db, "users", user.uid, "bodyMeasurements"), {
        gender,
        weight: weight === "--" ? "" : weight,
        height: height === "--" ? "" : height,
        ...measurementValues,
        recordedAt: serverTimestamp(),
      });

      setSavedMeasurementValues({ ...measurementValues });

      Alert.alert(
        "Progress saved",
        "Your body measurements have been saved successfully."
      );
    } catch (error) {
      console.log("Save body progress error:", error);

      Alert.alert(
        "Save failed",
        "Your progress could not be saved. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const getDifference = (currentValue?: string, previousValue?: string) => {
    if (
      currentValue == null ||
      previousValue == null ||
      currentValue === "" ||
      previousValue === ""
    ) {
      return null;
    }

    const current = Number(currentValue);
    const previous = Number(previousValue);

    if (!Number.isFinite(current) || !Number.isFinite(previous)) {
      return null;
    }

    return current - previous;
  };

  const renderDifference = (
    currentValue?: string,
    previousValue?: string,
    unit = "cm"
  ) => {
    const difference = getDifference(currentValue, previousValue);

    if (difference === null) {
      return <Text style={styles.comparisonUnavailable}>No previous data</Text>;
    }

    if (difference === 0) {
      return (
        <View style={styles.differenceRow}>
          <Minus size={14} color={MUTED} />
          <Text style={styles.differenceNeutral}>No change</Text>
        </View>
      );
    }

    const positive = difference > 0;

    return (
      <View style={styles.differenceRow}>
        {positive ? (
          <ArrowUpRight size={15} color={SUCCESS} />
        ) : (
          <ArrowDownRight size={15} color={DANGER} />
        )}

        <Text
          style={[
            styles.differenceValue,
            { color: positive ? SUCCESS : DANGER },
          ]}
        >
          {positive ? "+" : ""}
          {difference.toFixed(1).replace(".0", "")} {unit}
        </Text>
      </View>
    );
  };

  const renderAvatarLabel = (config: LabelConfig) => {
    const { id, title, side, labelY, labelX, lineOffset, lineGap } = config;

    const { width, height: areaHeight } = areaSize;
    const isLeft = side === "left";
    const point = dotPoints[gender][id];
    const value = getMeasurementValue(id);
    const textWidth = labelWidths[id] ?? DEFAULT_LABEL_WIDTH;

    const startX = isLeft
      ? labelX + textWidth + lineGap
      : width - labelX - textWidth - lineGap;

    const labelCenterY = labelY * areaHeight;
    const startY = labelCenterY + lineOffset;

    const endX = point.x * width;
    const endY = point.y * areaHeight;

    const deltaX = endX - startX;
    const deltaY = endY - startY;

    const length = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

    const angle = Math.atan2(deltaY, deltaX);
    const centerX = (startX + endX) / 2;
    const centerY = (startY + endY) / 2;

    return (
      <React.Fragment key={id}>
        <View
          pointerEvents="none"
          style={[
            styles.connectorLine,
            {
              left: centerX - length / 2,
              top: centerY - 0.75,
              width: length,
              transform: [{ rotate: `${angle}rad` }],
            },
          ]}
        />

        <Pressable
          hitSlop={10}
          onPress={() => openMeasurementById(id)}
          style={[
            styles.dotPressable,
            {
              left: endX - DOT_SIZE / 2,
              top: endY - DOT_SIZE / 2,
            },
          ]}
        >
          <View style={styles.labelDot} />
        </Pressable>

        <Pressable
          hitSlop={8}
          onPress={() => openMeasurementById(id)}
          onLayout={(event) =>
            updateLabelWidth(id, event.nativeEvent.layout.width)
          }
          style={[
            styles.avatarLabel,
            isLeft
              ? { left: labelX, alignItems: "flex-start" }
              : { right: labelX, alignItems: "flex-end" },
            { top: labelCenterY - LABEL_HEIGHT / 2 },
          ]}
        >
          <Text style={styles.avatarLabelTitle}>{title}</Text>

          <Text style={styles.avatarLabelValue}>
            {value}
            <Text style={styles.avatarLabelUnit}> cm</Text>
          </Text>
        </Pressable>
      </React.Fragment>
    );
  };

  const renderHistoryRecord = (record: BodyRecord, index: number) => (
    <View key={record.id} style={styles.historyRecordCard}>
      <View style={styles.historyRecordHeader}>
        <View style={styles.historyRecordIcon}>
          <CalendarDays size={18} color={PRIMARY} />
        </View>

        <View style={styles.historyRecordDateContainer}>
          <Text style={styles.historyRecordDate}>
            {formatDate(record.recordedAt)}
          </Text>
          <Text style={styles.historyRecordSubtitle}>
            Body measurement record
          </Text>
        </View>

        {index === 0 && (
          <View style={styles.latestBadge}>
            <Text style={styles.latestBadgeText}>Latest</Text>
          </View>
        )}
      </View>

      <View style={styles.historyRecordDivider} />

      <View style={styles.historyValuesGrid}>
        {comparisonItems.map((item) => {
          const value = record[item.id as keyof BodyRecord] as
            | string
            | undefined;

          if (!value) return null;

          return (
            <View key={item.id} style={styles.historyValueItem}>
              <Text style={styles.historyValueLabel}>{item.title}</Text>
              <Text style={styles.historyValueNumber}>
                {value}
                <Text style={styles.historyValueUnit}> {item.unit}</Text>
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );

  const latestRecord = records[0];
  const previousRecord = records[1];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + 12,
            paddingBottom: 135 + insets.bottom,
          },
        ]}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>FITLIFE BODY TRACKER</Text>
            <Text style={styles.headerTitle}>Body Journey</Text>
            <Text style={styles.headerSubtitle}>
              Track your body transformation
            </Text>
          </View>

          <View style={styles.headerIcon}>
            <Activity size={23} color={PRIMARY} strokeWidth={2} />
          </View>
        </View>

        <View
          style={styles.avatarArea}
          onLayout={(event) => {
            const { width, height: layoutHeight } = event.nativeEvent.layout;

            setAreaSize((previous) =>
              previous.width === width && previous.height === layoutHeight
                ? previous
                : { width, height: layoutHeight }
            );
          }}
        >
          <View pointerEvents="none" style={styles.avatarGlow} />

          <Image
            source={avatarImage}
            style={[
              styles.avatarImage,
              {
                transform: [
                  { translateY: currentTransform.translateY },
                  { scale: currentTransform.scale },
                ],
              },
            ]}
            resizeMode="contain"
          />

          {areaSize.width > 0 && avatarLabels.map(renderAvatarLabel)}
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Body Overview</Text>
            <Text style={styles.sectionSubtitle}>
              Your current physical details
            </Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <GlassCard style={styles.statCard}>
            <View style={styles.statIconBlue}>
              <TrendingUp size={20} color={PRIMARY} />
            </View>

            <Text style={styles.statLabel}>Current Weight</Text>

            <Text style={styles.statValue}>
              {weight}
              <Text style={styles.statUnit}> kg</Text>
            </Text>
          </GlassCard>

          <GlassCard style={styles.statCard}>
            <View style={styles.statIconPurple}>
              <Ruler size={20} color="#7770C8" />
            </View>

            <Text style={styles.statLabel}>Height</Text>

            <Text style={styles.statValue}>
              {height}
              <Text style={styles.statUnit}> cm</Text>
            </Text>
          </GlassCard>
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Body Measurements</Text>
            <Text style={styles.sectionSubtitle}>
              Tap any measurement to update your values
            </Text>
          </View>
        </View>

        <View style={styles.measureGrid}>
          {measurements.map((item) => {
            const value = measurementValues[item.id];

            return (
              <Pressable
                key={item.id}
                onPress={() => openMeasurement(item)}
                style={({ pressed }) => [
                  styles.measureCard,
                  pressed && styles.cardPressed,
                ]}
              >
                <View style={styles.measureTopRow}>
                  <Text style={styles.measureTitle}>{item.title}</Text>

                  <View style={styles.measureEdit}>
                    <Pencil size={15} color={PRIMARY} />
                  </View>
                </View>

                <Text style={styles.measureSubtitle}>{item.subtitle}</Text>

                <View style={styles.measureValueRow}>
                  <Text style={styles.measureValue}>{value || "--"}</Text>
                  <Text style={styles.measureUnit}>cm</Text>
                </View>

                <Text style={styles.measureAction}>Tap to update</Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable
          onPress={saveProgress}
          disabled={saving || !hasUnsavedChanges}
          style={({ pressed }) => [
            styles.saveProgressButton,
            pressed && styles.saveButtonPressed,
            (saving || !hasUnsavedChanges) && styles.saveButtonDisabled,
          ]}
        >
          {saving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Save size={19} color="#FFFFFF" />
              <Text style={styles.saveProgressText}>Save Progress</Text>
            </>
          )}
        </Pressable>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Body Progress</Text>
            <Text style={styles.sectionSubtitle}>
              Compare your latest record with the previous one
            </Text>
          </View>
        </View>

        {latestRecord && previousRecord ? (
          <GlassCard style={styles.progressCard}>
            <View style={styles.progressDateHeader}>
              <View>
                <Text style={styles.progressSmallLabel}>LATEST RECORD</Text>
                <Text style={styles.progressDate}>
                  {formatDate(latestRecord.recordedAt)}
                </Text>
              </View>

              <View style={styles.previousDateBox}>
                <Text style={styles.progressSmallLabel}>PREVIOUS</Text>
                <Text style={styles.previousDate}>
                  {formatDate(previousRecord.recordedAt)}
                </Text>
              </View>
            </View>

            <View style={styles.comparisonGrid}>
              {comparisonItems.map((item) => {
                const currentValue = latestRecord[
                  item.id as keyof BodyRecord
                ] as string | undefined;

                const previousValue = previousRecord[
                  item.id as keyof BodyRecord
                ] as string | undefined;

                if (
                  (!currentValue || currentValue === "") &&
                  (!previousValue || previousValue === "")
                ) {
                  return null;
                }

                return (
                  <View key={item.id} style={styles.comparisonItem}>
                    <Text style={styles.comparisonTitle}>{item.title}</Text>

                    <View style={styles.comparisonNumbers}>
                      <Text style={styles.comparisonCurrent}>
                        {currentValue || "--"}
                        <Text style={styles.comparisonUnit}> {item.unit}</Text>
                      </Text>

                      <Text style={styles.comparisonPrevious}>
                        Previous: {previousValue || "--"}
                      </Text>
                    </View>

                    {renderDifference(currentValue, previousValue, item.unit)}
                  </View>
                );
              })}
            </View>
          </GlassCard>
        ) : (
          <GlassCard style={styles.emptyProgressCard}>
            <View style={styles.emptyProgressIcon}>
              <TrendingUp size={27} color={PRIMARY} />
            </View>

            <Text style={styles.emptyProgressTitle}>
              {records.length === 0
                ? "Start Your Progress Journey"
                : "One More Record Needed"}
            </Text>

            <Text style={styles.emptyProgressSubtitle}>
              {records.length === 0
                ? "Save your first body measurement record. Your next record will show how your body has changed."
                : "Save another measurement record on a later date to compare your body changes."}
            </Text>

            <View style={styles.recordCountRow}>
              <History size={16} color={PRIMARY} />
              <Text style={styles.recordCountText}>
                {records.length} saved{" "}
                {records.length === 1 ? "record" : "records"}
              </Text>
            </View>
          </GlassCard>
        )}

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Your Records</Text>
            <Text style={styles.sectionSubtitle}>
              Keep track of your previous measurements
            </Text>
          </View>
        </View>

        <Pressable
          onPress={() => setHistoryVisible(true)}
          style={({ pressed }) => [
            styles.historyEntryCard,
            pressed && styles.cardPressed,
          ]}
        >
          <View style={styles.historyEntryIcon}>
            <History size={23} color={PRIMARY} />
          </View>

          <View style={styles.historyEntryContent}>
            <Text style={styles.historyEntryTitle}>Measurement History</Text>
            <Text style={styles.historyEntrySubtitle}>
              {records.length > 0
                ? `${records.length} saved ${
                    records.length === 1 ? "record" : "records"
                  } · View your progress`
                : "View your saved body measurement records"}
            </Text>
          </View>

          <ChevronRight size={22} color={MUTED} />
        </Pressable>
      </ScrollView>

      <Modal
        visible={selectedMeasurement !== null}
        transparent
        animationType="fade"
        onRequestClose={closeMeasurement}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <Pressable style={styles.modalBackdrop} onPress={closeMeasurement} />

          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>
                  {selectedMeasurement?.title}
                </Text>

                <Text style={styles.modalSubtitle}>
                  Enter your measurement in centimetres
                </Text>
              </View>

              <Pressable onPress={closeMeasurement} style={styles.modalClose}>
                <X size={20} color={MUTED} />
              </Pressable>
            </View>

            <View style={styles.inputContainer}>
              <TextInput
                value={inputValue}
                onChangeText={setInputValue}
                placeholder="Enter measurement"
                placeholderTextColor="#9298AA"
                keyboardType="decimal-pad"
                style={styles.measureInput}
              />

              <Text style={styles.inputUnit}>cm</Text>
            </View>

            <View style={styles.modalActions}>
              <Pressable onPress={closeMeasurement} style={styles.cancelButton}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </Pressable>

              <Pressable onPress={saveMeasurement} style={styles.saveButton}>
                <Check size={18} color="#FFFFFF" />
                <Text style={styles.saveButtonText}>Save</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal
        visible={historyVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setHistoryVisible(false)}
      >
        <View style={styles.historyModalOverlay}>
          <Pressable
            style={styles.historyModalBackdrop}
            onPress={() => setHistoryVisible(false)}
          />

          <View
            style={[
              styles.historyBottomSheet,
              { paddingBottom: Math.max(insets.bottom, 20) },
            ]}
          >
            <View style={styles.sheetHandle} />

            <View style={styles.historySheetHeader}>
              <View style={styles.historySheetHeading}>
                <View style={styles.historySheetIcon}>
                  <History size={22} color={PRIMARY} />
                </View>

                <View>
                  <Text style={styles.historySheetTitle}>
                    Measurement History
                  </Text>
                  <Text style={styles.historySheetSubtitle}>
                    {records.length} saved{" "}
                    {records.length === 1 ? "record" : "records"}
                  </Text>
                </View>
              </View>

              <Pressable
                onPress={() => setHistoryVisible(false)}
                style={styles.sheetCloseButton}
              >
                <X size={20} color={MUTED} />
              </Pressable>
            </View>

            {records.length > 0 ? (
              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.historySheetList}
              >
                {records.map((record, index) =>
                  renderHistoryRecord(record, index)
                )}
              </ScrollView>
            ) : (
              <View style={styles.historySheetEmpty}>
                <View style={styles.historyEmptyIcon}>
                  <History size={30} color={PRIMARY} />
                </View>

                <Text style={styles.historyEmptyTitle}>No History Yet</Text>

                <Text style={styles.historyEmptyDescription}>
                  Your saved body measurement records will appear here. Save
                  your first progress record to get started.
                </Text>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },

  scrollContent: {
    paddingHorizontal: 20,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 25,
  },

  eyebrow: {
    color: PRIMARY,
    fontSize: 11,
    letterSpacing: 1.5,
    fontFamily: "Outfit_700Bold",
    marginBottom: 5,
  },

  headerTitle: {
    fontSize: 30,
    fontFamily: "Outfit_700Bold",
    color: DARK,
  },

  headerSubtitle: {
    fontSize: 14,
    fontFamily: "Outfit_400Regular",
    color: MUTED,
    marginTop: 3,
  },

  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.95)",
    shadowColor: "#6574C8",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3,
  },

  avatarArea: {
    height: 480,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    overflow: "visible",
    backgroundColor: "transparent",
    marginTop: 15,
    marginBottom: 5,
  },

  avatarGlow: {
    position: "absolute",
    width: 205,
    height: 345,
    borderRadius: 180,
    backgroundColor: "rgba(91,157,255,0.10)",
    opacity: 0.8,
    shadowColor: "#438CFF",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.95,
    shadowRadius: 75,
    elevation: 18,
  },

  avatarImage: {
    width: "100%",
    height: "100%",
    position: "absolute",
    zIndex: 2,
  },

  avatarLabel: {
    position: "absolute",
    zIndex: 4,
    height: LABEL_HEIGHT,
    justifyContent: "center",
  },

  avatarLabelTitle: {
    color: DARK,
    fontSize: 16,
    fontFamily: "Outfit_700Bold",
  },

  avatarLabelValue: {
    color: PRIMARY,
    fontSize: 18,
    fontFamily: "Outfit_700Bold",
    marginTop: 1,
  },

  avatarLabelUnit: {
    color: MUTED,
    fontSize: 13,
    fontFamily: "Outfit_500Medium",
  },

  connectorLine: {
    position: "absolute",
    zIndex: 3,
    height: 1.5,
    backgroundColor: "rgba(74,85,214,0.65)",
  },

  dotPressable: {
    position: "absolute",
    zIndex: 5,
    width: DOT_SIZE,
    height: DOT_SIZE,
  },

  labelDot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
    backgroundColor: PRIMARY,
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },

  sectionHeader: {
    marginTop: 27,
    marginBottom: 15,
  },

  sectionTitle: {
    fontSize: 22,
    fontFamily: "Outfit_700Bold",
    color: DARK,
  },

  sectionSubtitle: {
    fontSize: 14,
    fontFamily: "Outfit_400Regular",
    color: MUTED,
    marginTop: 4,
  },

  statsRow: {
    flexDirection: "row",
    gap: 13,
  },

  statCard: {
    flex: 1,
    borderRadius: 19,
    padding: 0,
  },

  statIconBlue: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "#EEF0FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },

  statIconPurple: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "#F0EEFF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },

  statLabel: {
    color: "#666E86",
    fontSize: 14,
    fontFamily: "Outfit_500Medium",
  },

  statValue: {
    color: DARK,
    fontSize: 28,
    fontFamily: "Outfit_700Bold",
    marginTop: 5,
  },

  statUnit: {
    color: MUTED,
    fontSize: 14,
    fontFamily: "Outfit_500Medium",
  },

  measureGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 13,
  },

  measureCard: {
    width: "48.5%",
    minHeight: 148,
    backgroundColor: "rgba(255,255,255,0.88)",
    borderRadius: 18,
    padding: 15,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.98)",
    shadowColor: "#6574C8",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.075,
    shadowRadius: 11,
    elevation: 3,
  },

  measureTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  measureTitle: {
    color: DARK,
    fontSize: 18,
    fontFamily: "Outfit_700Bold",
  },

  measureEdit: {
    width: 29,
    height: 29,
    borderRadius: 10,
    backgroundColor: "#EEF0FF",
    alignItems: "center",
    justifyContent: "center",
  },

  measureSubtitle: {
    color: "#737B92",
    fontSize: 13,
    fontFamily: "Outfit_400Regular",
    marginTop: 5,
  },

  measureValueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 5,
    marginTop: 12,
  },

  measureValue: {
    color: DARK,
    fontSize: 29,
    fontFamily: "Outfit_700Bold",
  },

  measureUnit: {
    color: "#737B92",
    fontSize: 14,
    fontFamily: "Outfit_500Medium",
  },

  measureAction: {
    color: PRIMARY,
    fontSize: 13,
    fontFamily: "Outfit_600SemiBold",
    marginTop: 4,
  },

  cardPressed: {
    opacity: 0.75,
    transform: [{ scale: 0.98 }],
  },

  saveProgressButton: {
    height: 54,
    borderRadius: 16,
    backgroundColor: PRIMARY,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 22,
    shadowColor: PRIMARY,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.23,
    shadowRadius: 12,
    elevation: 4,
  },

  saveProgressText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontFamily: "Outfit_700Bold",
  },

  saveButtonPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },

  saveButtonDisabled: {
    opacity: 0.4,
    shadowOpacity: 0,
    elevation: 0,
  },

  progressCard: {
    borderRadius: 21,
    padding: 0,
  },

  progressDateHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 17,
    borderBottomWidth: 1,
    borderBottomColor: "#E9EAF3",
  },

  progressSmallLabel: {
    color: MUTED,
    fontSize: 11,
    letterSpacing: 1,
    fontFamily: "Outfit_700Bold",
  },

  progressDate: {
    color: DARK,
    fontSize: 17,
    fontFamily: "Outfit_700Bold",
    marginTop: 5,
  },

  previousDateBox: {
    alignItems: "flex-end",
  },

  previousDate: {
    color: MUTED,
    fontSize: 14,
    fontFamily: "Outfit_600SemiBold",
    marginTop: 5,
  },

  comparisonGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 16,
    paddingTop: 18,
  },

  comparisonItem: {
    width: "48%",
    minHeight: 91,
    padding: 12,
    borderRadius: 14,
    backgroundColor: "rgba(238,240,255,0.55)",
  },

  comparisonTitle: {
    color: MUTED,
    fontSize: 14,
    fontFamily: "Outfit_600SemiBold",
  },

  comparisonNumbers: {
    marginTop: 7,
  },

  comparisonCurrent: {
    color: DARK,
    fontSize: 23,
    fontFamily: "Outfit_700Bold",
  },

  comparisonUnit: {
    color: MUTED,
    fontSize: 13,
    fontFamily: "Outfit_500Medium",
  },

  comparisonPrevious: {
    color: MUTED,
    fontSize: 12,
    fontFamily: "Outfit_400Regular",
    marginTop: 3,
  },

  differenceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginTop: 6,
  },

  differenceValue: {
    fontSize: 13,
    fontFamily: "Outfit_700Bold",
  },

  differenceNeutral: {
    color: MUTED,
    fontSize: 13,
    fontFamily: "Outfit_600SemiBold",
  },

  comparisonUnavailable: {
    color: MUTED,
    fontSize: 12,
    fontFamily: "Outfit_400Regular",
    marginTop: 6,
  },

  emptyProgressCard: {
    borderRadius: 21,
    padding: 0,
    alignItems: "center",
  },

  emptyProgressIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: "#EEF0FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 13,
  },

  emptyProgressTitle: {
    color: DARK,
    fontSize: 19,
    fontFamily: "Outfit_700Bold",
    textAlign: "center",
  },

  emptyProgressSubtitle: {
    color: MUTED,
    fontSize: 14,
    lineHeight: 21,
    fontFamily: "Outfit_400Regular",
    textAlign: "center",
    marginTop: 8,
  },

  recordCountRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 17,
    paddingHorizontal: 13,
    paddingVertical: 8,
    backgroundColor: "#EEF0FF",
    borderRadius: 20,
  },

  recordCountText: {
    color: PRIMARY,
    fontSize: 13,
    fontFamily: "Outfit_600SemiBold",
  },

  historyEntryCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.9)",
    borderRadius: 19,
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.98)",
    shadowColor: "#6574C8",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 3,
  },

  historyEntryIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: "#EEF0FF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 13,
  },

  historyEntryContent: {
    flex: 1,
  },

  historyEntryTitle: {
    color: DARK,
    fontSize: 17,
    fontFamily: "Outfit_700Bold",
  },

  historyEntrySubtitle: {
    color: MUTED,
    fontSize: 13,
    fontFamily: "Outfit_400Regular",
    marginTop: 4,
    lineHeight: 18,
  },

  latestBadge: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: "#EEF0FF",
    marginLeft: 5,
  },

  latestBadgeText: {
    color: PRIMARY,
    fontSize: 11,
    fontFamily: "Outfit_700Bold",
  },

  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },

  modalBackdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(25,30,55,0.4)",
  },

  modalCard: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 23,
    padding: 22,
    shadowColor: "#20233A",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 10,
  },

  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 23,
  },

  modalTitle: {
    color: DARK,
    fontSize: 23,
    fontFamily: "Outfit_700Bold",
  },

  modalSubtitle: {
    color: MUTED,
    fontSize: 14,
    fontFamily: "Outfit_400Regular",
    marginTop: 5,
  },

  modalClose: {
    width: 37,
    height: 37,
    borderRadius: 12,
    backgroundColor: "#F2F3F8",
    alignItems: "center",
    justifyContent: "center",
  },

  inputContainer: {
    height: 56,
    borderRadius: 14,
    backgroundColor: "#F6F7FB",
    borderWidth: 1,
    borderColor: "#E5E8F2",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
  },

  measureInput: {
    flex: 1,
    color: DARK,
    fontSize: 18,
    fontFamily: "Outfit_500Medium",
    paddingVertical: 0,
  },

  inputUnit: {
    color: MUTED,
    fontSize: 15,
    fontFamily: "Outfit_600SemiBold",
  },

  modalActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 21,
  },

  cancelButton: {
    flex: 1,
    height: 49,
    borderRadius: 13,
    backgroundColor: "#F1F2F8",
    alignItems: "center",
    justifyContent: "center",
  },

  cancelButtonText: {
    color: "#626A82",
    fontSize: 16,
    fontFamily: "Outfit_600SemiBold",
  },

  saveButton: {
    flex: 1,
    height: 49,
    borderRadius: 13,
    backgroundColor: PRIMARY,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowColor: PRIMARY,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
    elevation: 3,
  },

  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontFamily: "Outfit_700Bold",
  },

  historyModalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
  },

  historyModalBackdrop: {
    position: "absolute",
    top: 0,
    bottom: 0,
    right: 0,
    left: 0,
    backgroundColor: "rgba(25,30,55,0.42)",
  },

  historyBottomSheet: {
    backgroundColor: Colors.light.background,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 12,
    paddingHorizontal: 20,
    maxHeight: "85%",
    minHeight: "48%",
  },

  sheetHandle: {
    width: 43,
    height: 5,
    borderRadius: 5,
    backgroundColor: "#C9CDDC",
    alignSelf: "center",
    marginBottom: 20,
  },

  historySheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },

  historySheetHeading: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  historySheetIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: "#EEF0FF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  historySheetTitle: {
    color: DARK,
    fontSize: 20,
    fontFamily: "Outfit_700Bold",
  },

  historySheetSubtitle: {
    color: MUTED,
    fontSize: 13,
    fontFamily: "Outfit_400Regular",
    marginTop: 3,
  },

  sheetCloseButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  historySheetList: {
    paddingBottom: 15,
    gap: 13,
  },

  historyRecordCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 15,
    borderWidth: 1,
    borderColor: "rgba(220,224,242,0.8)",
    shadowColor: "#6574C8",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.055,
    shadowRadius: 8,
    elevation: 2,
  },

  historyRecordHeader: {
    flexDirection: "row",
    alignItems: "center",
  },

  historyRecordIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: "#EEF0FF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },

  historyRecordDateContainer: {
    flex: 1,
  },

  historyRecordDate: {
    color: DARK,
    fontSize: 16,
    fontFamily: "Outfit_700Bold",
  },

  historyRecordSubtitle: {
    color: MUTED,
    fontSize: 12,
    fontFamily: "Outfit_400Regular",
    marginTop: 3,
  },

  historyRecordDivider: {
    height: 1,
    backgroundColor: "#ECEEF5",
    marginVertical: 14,
  },

  historyValuesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    rowGap: 13,
  },

  historyValueItem: {
    width: "33.33%",
  },

  historyValueLabel: {
    color: MUTED,
    fontSize: 12,
    fontFamily: "Outfit_500Medium",
  },

  historyValueNumber: {
    color: DARK,
    fontSize: 17,
    fontFamily: "Outfit_700Bold",
    marginTop: 4,
  },

  historyValueUnit: {
    color: MUTED,
    fontSize: 11,
    fontFamily: "Outfit_500Medium",
  },

  historySheetEmpty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 25,
    paddingBottom: 35,
  },

  historyEmptyIcon: {
    width: 65,
    height: 65,
    borderRadius: 21,
    backgroundColor: "#EEF0FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
  },

  historyEmptyTitle: {
    color: DARK,
    fontSize: 19,
    fontFamily: "Outfit_700Bold",
  },

  historyEmptyDescription: {
    color: MUTED,
    fontSize: 14,
    lineHeight: 21,
    fontFamily: "Outfit_400Regular",
    textAlign: "center",
    marginTop: 8,
  },
});
