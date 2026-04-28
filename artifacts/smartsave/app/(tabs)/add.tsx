import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CustomButton } from "@/components/CustomButton";
import { useFood } from "@/context/FoodContext";
import { useTheme } from "@/context/ThemeContext";
import {
  CATEGORIES,
  type CategoryId,
  type FeatherIconName,
} from "@/utils/categories";
import { addDays, formatDate, todayISO } from "@/utils/dateHelper";

function FieldLabel({ label, icon }: { label: string; icon: FeatherIconName }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 8 }}>
      <Feather name={icon} size={13} color={colors.mutedForeground} />
      <Text
        style={{
          fontFamily: "Inter_600SemiBold",
          fontSize: 12,
          color: colors.mutedForeground,
          marginLeft: 6,
          letterSpacing: 0.4,
        }}
      >
        {label.toUpperCase()}
      </Text>
    </View>
  );
}

export default function AddFoodScreen() {
  const { colors, isDark } = useTheme();
  const { addItem } = useFood();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [name, setName] = useState<string>("");
  const [category, setCategory] = useState<CategoryId>("produce");
  const [purchaseDate, setPurchaseDate] = useState<string>(todayISO());
  const [expiryDate, setExpiryDate] = useState<string>(addDays(todayISO(), 7));
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const quickExpiryOptions = [
    { label: "+3d", days: 3 },
    { label: "+7d", days: 7 },
    { label: "+14d", days: 14 },
    { label: "+30d", days: 30 },
  ];

  const handlePickImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Permission needed", "Please allow access to your photos.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
      if (Platform.OS !== "web") {
        Haptics.selectionAsync().catch(() => undefined);
      }
    }
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      Alert.alert("Name required", "Please enter a name for the food item.");
      return;
    }
    setSubmitting(true);
    try {
      await addItem({
        name: name.trim(),
        category,
        purchaseDate,
        expiryDate,
        imageUri,
      });
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
          () => undefined,
        );
      }
      // Reset form for the next entry
      setName("");
      setCategory("produce");
      setPurchaseDate(todayISO());
      setExpiryDate(addDays(todayISO(), 7));
      setImageUri(null);
      router.push("/(tabs)");
    } catch (e) {
      Alert.alert("Error", e instanceof Error ? e.message : "Could not save item");
    } finally {
      setSubmitting(false);
    }
  };

  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const webBottomInset = Platform.OS === "web" ? 100 : 100;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{
        paddingTop: insets.top + webTopInset + 8,
        paddingBottom: webBottomInset + 24,
        paddingHorizontal: 16,
      }}
      keyboardShouldPersistTaps="handled"
    >
      <Text
        style={{
          fontFamily: "Inter_500Medium",
          fontSize: 13,
          color: colors.mutedForeground,
          letterSpacing: 0.4,
        }}
      >
        TRACK NEW ITEM
      </Text>
      <Text
        style={{
          fontFamily: "Inter_700Bold",
          fontSize: 28,
          color: colors.foreground,
          marginTop: 2,
          marginBottom: 24,
        }}
      >
        Add Food
      </Text>

      {/* Image Picker */}
      <Pressable
        onPress={handlePickImage}
        style={({ pressed }) => [
          styles.imagePicker,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            borderRadius: colors.radius,
            opacity: pressed ? 0.85 : 1,
          },
        ]}
      >
        {imageUri ? (
          <Image
            source={{ uri: imageUri }}
            style={[StyleSheet.absoluteFill, { borderRadius: colors.radius }]}
            contentFit="cover"
          />
        ) : (
          <>
            <View
              style={[
                styles.imageIconWrap,
                { backgroundColor: colors.secondary, borderRadius: 999 },
              ]}
            >
              <Feather name="camera" size={20} color={colors.primary} />
            </View>
            <Text
              style={{
                fontFamily: "Inter_500Medium",
                fontSize: 13,
                color: colors.mutedForeground,
                marginTop: 8,
              }}
            >
              Tap to add a photo (optional)
            </Text>
          </>
        )}
      </Pressable>

      {/* Name */}
      <View style={{ marginTop: 20 }}>
        <FieldLabel label="Name" icon="tag" />
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="e.g. Whole milk"
          placeholderTextColor={colors.mutedForeground}
          style={[
            styles.input,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              color: colors.foreground,
              borderRadius: colors.radius,
              fontFamily: "Inter_500Medium",
            },
          ]}
        />
      </View>

      {/* Category */}
      <View style={{ marginTop: 20 }}>
        <FieldLabel label="Category" icon="grid" />
        <View style={styles.catGrid}>
          {CATEGORIES.map((c) => {
            const active = category === c.id;
            return (
              <Pressable
                key={c.id}
                onPress={() => setCategory(c.id)}
                style={({ pressed }) => [
                  styles.catBtn,
                  {
                    backgroundColor: active ? c.background : colors.card,
                    borderColor: active ? c.color : colors.border,
                    borderRadius: colors.radius,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <Feather
                  name={c.icon}
                  size={18}
                  color={active ? c.color : colors.mutedForeground}
                />
                <Text
                  style={{
                    fontFamily: active ? "Inter_600SemiBold" : "Inter_500Medium",
                    fontSize: 12,
                    color: active ? c.color : colors.foreground,
                    marginTop: 6,
                  }}
                >
                  {c.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Purchase Date */}
      <View style={{ marginTop: 20 }}>
        <FieldLabel label="Purchase Date" icon="shopping-cart" />
        <View style={[styles.dateRow]}>
          <Pressable
            onPress={() => setPurchaseDate(todayISO())}
            style={[
              styles.dateBox,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderRadius: colors.radius,
              },
            ]}
          >
            <Text
              style={{
                fontFamily: "Inter_600SemiBold",
                fontSize: 15,
                color: colors.foreground,
              }}
            >
              {formatDate(purchaseDate)}
            </Text>
          </Pressable>
          <CustomButton
            label="Today"
            variant="secondary"
            size="sm"
            onPress={() => setPurchaseDate(todayISO())}
          />
        </View>
      </View>

      {/* Expiry Date */}
      <View style={{ marginTop: 20 }}>
        <FieldLabel label="Expiry Date" icon="calendar" />
        <View
          style={[
            styles.dateBox,
            {
              backgroundColor: isDark ? colors.card : "#fff5f0",
              borderColor: colors.border,
              borderRadius: colors.radius,
            },
          ]}
        >
          <Text
            style={{
              fontFamily: "Inter_600SemiBold",
              fontSize: 15,
              color: colors.foreground,
            }}
          >
            {formatDate(expiryDate)}
          </Text>
        </View>
        <View style={styles.quickRow}>
          {quickExpiryOptions.map((opt) => (
            <Pressable
              key={opt.label}
              onPress={() => setExpiryDate(addDays(todayISO(), opt.days))}
              style={({ pressed }) => [
                styles.quickBtn,
                {
                  backgroundColor: colors.secondary,
                  borderRadius: 999,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Text
                style={{
                  fontFamily: "Inter_600SemiBold",
                  fontSize: 13,
                  color: colors.secondaryForeground,
                }}
              >
                {opt.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={{ marginTop: 28 }}>
        <CustomButton
          label="Save item"
          icon="check"
          onPress={handleSubmit}
          loading={submitting}
          fullWidth
          size="lg"
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  imagePicker: {
    height: 140,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderStyle: "dashed",
    overflow: "hidden",
  },
  imageIconWrap: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  input: {
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderWidth: 1,
    fontSize: 15,
  },
  catGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  catBtn: {
    width: "30%",
    flexGrow: 1,
    minWidth: 100,
    aspectRatio: 1.4,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    padding: 8,
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  dateBox: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderWidth: 1,
  },
  quickRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 10,
    flexWrap: "wrap",
  },
  quickBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
});
