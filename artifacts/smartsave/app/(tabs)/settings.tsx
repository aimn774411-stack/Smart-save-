import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useFood } from "@/context/FoodContext";
import { useTheme, type ThemeMode } from "@/context/ThemeContext";
import type { FeatherIconName } from "@/utils/categories";

const NOTIF_KEY = "@smartsave/notifications-enabled";

function Row({
  icon,
  label,
  description,
  right,
  onPress,
  destructive,
}: {
  icon: FeatherIconName;
  label: string;
  description?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  destructive?: boolean;
}) {
  const { colors } = useTheme();
  const labelColor = destructive ? colors.destructive : colors.foreground;
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: pressed && onPress ? colors.muted : "transparent",
        },
      ]}
    >
      <View
        style={[
          styles.rowIcon,
          {
            backgroundColor: destructive ? "#fbe5e1" : colors.secondary,
            borderRadius: 10,
          },
        ]}
      >
        <Feather
          name={icon}
          size={16}
          color={destructive ? colors.destructive : colors.primary}
        />
      </View>
      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontFamily: "Inter_600SemiBold",
            fontSize: 15,
            color: labelColor,
          }}
        >
          {label}
        </Text>
        {description ? (
          <Text
            style={{
              fontFamily: "Inter_400Regular",
              fontSize: 12,
              color: colors.mutedForeground,
              marginTop: 2,
            }}
          >
            {description}
          </Text>
        ) : null}
      </View>
      {right ?? (onPress ? (
        <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
      ) : null)}
    </Pressable>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <View style={{ marginBottom: 24 }}>
      <Text
        style={{
          fontFamily: "Inter_600SemiBold",
          fontSize: 12,
          color: colors.mutedForeground,
          letterSpacing: 0.5,
          paddingHorizontal: 16,
          marginBottom: 8,
        }}
      >
        {title.toUpperCase()}
      </Text>
      <View
        style={{
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderWidth: 1,
          borderRadius: colors.radius,
          marginHorizontal: 16,
          overflow: "hidden",
        }}
      >
        {children}
      </View>
    </View>
  );
}

export default function SettingsScreen() {
  const { colors, mode, setMode } = useTheme();
  const insets = useSafeAreaInsets();
  const { items, deleteAll } = useFood();
  const [notifications, setNotifications] = useState<boolean>(true);

  useEffect(() => {
    AsyncStorage.getItem(NOTIF_KEY).then((v) => {
      if (v !== null) setNotifications(v === "true");
    });
  }, []);

  const updateNotifications = (next: boolean) => {
    setNotifications(next);
    AsyncStorage.setItem(NOTIF_KEY, String(next)).catch(() => undefined);
  };

  const handleDeleteAll = () => {
    if (Platform.OS === "web") {
      const ok = window.confirm("Delete all food data? This cannot be undone.");
      if (ok) deleteAll();
      return;
    }
    Alert.alert(
      "Delete all data?",
      "This will remove every tracked food item from the database. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete all",
          style: "destructive",
          onPress: () => deleteAll(),
        },
      ],
    );
  };

  const themeOptions: { id: ThemeMode; label: string; icon: FeatherIconName }[] = [
    { id: "system", label: "System", icon: "smartphone" },
    { id: "light", label: "Light", icon: "sun" },
    { id: "dark", label: "Dark", icon: "moon" },
  ];

  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const webBottomInset = Platform.OS === "web" ? 100 : 100;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{
        paddingTop: insets.top + webTopInset + 8,
        paddingBottom: webBottomInset + 24,
      }}
    >
      <View style={{ paddingHorizontal: 16, paddingBottom: 24 }}>
        <Text
          style={{
            fontFamily: "Inter_500Medium",
            fontSize: 13,
            color: colors.mutedForeground,
            letterSpacing: 0.4,
          }}
        >
          PREFERENCES
        </Text>
        <Text
          style={{
            fontFamily: "Inter_700Bold",
            fontSize: 28,
            color: colors.foreground,
            marginTop: 2,
          }}
        >
          Settings
        </Text>
      </View>

      <Section title="Appearance">
        <View style={{ paddingVertical: 8, paddingHorizontal: 12 }}>
          <Text
            style={{
              fontFamily: "Inter_600SemiBold",
              fontSize: 13,
              color: colors.foreground,
              marginBottom: 8,
              paddingHorizontal: 4,
            }}
          >
            Theme
          </Text>
          <View
            style={{
              flexDirection: "row",
              backgroundColor: colors.muted,
              borderRadius: 12,
              padding: 4,
              gap: 4,
            }}
          >
            {themeOptions.map((opt) => {
              const active = mode === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  onPress={() => setMode(opt.id)}
                  style={({ pressed }) => [
                    {
                      flex: 1,
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "center",
                      paddingVertical: 10,
                      borderRadius: 10,
                      backgroundColor: active ? colors.card : "transparent",
                      opacity: pressed ? 0.85 : 1,
                    },
                  ]}
                >
                  <Feather
                    name={opt.icon}
                    size={14}
                    color={active ? colors.primary : colors.mutedForeground}
                    style={{ marginRight: 6 }}
                  />
                  <Text
                    style={{
                      fontFamily: active ? "Inter_600SemiBold" : "Inter_500Medium",
                      fontSize: 13,
                      color: active ? colors.foreground : colors.mutedForeground,
                    }}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </Section>

      <Section title="Notifications">
        <Row
          icon="bell"
          label="Expiry reminders"
          description="Get reminded 3 days before your food expires."
          right={
            <Switch
              value={notifications}
              onValueChange={updateNotifications}
              thumbColor={notifications ? colors.primary : "#f4f4f5"}
              trackColor={{ false: colors.muted, true: colors.secondary }}
              ios_backgroundColor={colors.muted}
            />
          }
        />
      </Section>

      <Section title="About">
        <Row
          icon="database"
          label="Tracked items"
          description={`${items.length} item${items.length === 1 ? "" : "s"} stored locally`}
        />
        <View style={{ height: 1, backgroundColor: colors.border, marginLeft: 60 }} />
        <Row
          icon="info"
          label="SmartSave"
          description="Version 1.0.0 — built with React Native + SQLite"
        />
      </Section>

      <Section title="Data">
        <Row
          icon="trash-2"
          label="Delete all data"
          description="Permanently remove every tracked item."
          onPress={handleDeleteAll}
          destructive
        />
      </Section>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  rowIcon: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
});
