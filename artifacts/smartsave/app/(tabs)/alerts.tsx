import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useMemo } from "react";
import { FlatList, Platform, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CustomButton } from "@/components/CustomButton";
import { EmptyState } from "@/components/EmptyState";
import { FoodCard } from "@/components/FoodCard";
import { useFood } from "@/context/FoodContext";
import { useTheme } from "@/context/ThemeContext";
import { daysUntil, getStatus } from "@/utils/dateHelper";

export default function AlertsScreen() {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { items } = useFood();

  const expired = useMemo(
    () =>
      items.filter(
        (it) => it.status === "active" && getStatus(it.expiryDate) === "expired",
      ),
    [items],
  );

  const urgent = useMemo(
    () =>
      items
        .filter(
          (it) =>
            it.status === "active" &&
            (getStatus(it.expiryDate) === "urgent" ||
              getStatus(it.expiryDate) === "soon"),
        )
        .sort((a, b) => daysUntil(a.expiryDate) - daysUntil(b.expiryDate)),
    [items],
  );

  type Section = { title: string; key: string; data: typeof items; tint: string };

  const sections: Section[] = [];
  if (expired.length > 0)
    sections.push({
      title: "Already expired",
      key: "expired",
      data: expired,
      tint: colors.destructive,
    });
  if (urgent.length > 0)
    sections.push({
      title: "Use within 3 days",
      key: "urgent",
      data: urgent,
      tint: colors.warning,
    });

  type Row =
    | { kind: "header"; title: string; tint: string; key: string }
    | { kind: "item"; item: (typeof items)[number]; key: string };

  const flat: Row[] = [];
  sections.forEach((s) => {
    flat.push({ kind: "header", title: s.title, tint: s.tint, key: `h-${s.key}` });
    s.data.forEach((it) => flat.push({ kind: "item", item: it, key: `i-${it.id}` }));
  });

  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const webBottomInset = Platform.OS === "web" ? 100 : 100;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <FlatList
        data={flat}
        keyExtractor={(row) => row.key}
        contentContainerStyle={{
          paddingTop: insets.top + webTopInset,
          paddingBottom: webBottomInset,
        }}
        ListHeaderComponent={
          <View style={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16 }}>
            <Text
              style={{
                fontFamily: "Inter_500Medium",
                fontSize: 13,
                color: colors.mutedForeground,
                letterSpacing: 0.4,
              }}
            >
              ATTENTION NEEDED
            </Text>
            <Text
              style={{
                fontFamily: "Inter_700Bold",
                fontSize: 28,
                color: colors.foreground,
                marginTop: 2,
              }}
            >
              Expiring Soon
            </Text>
            <View
              style={[
                styles.banner,
                {
                  backgroundColor: isDark ? colors.card : "#fff5f0",
                  borderColor: colors.border,
                  borderRadius: colors.radius,
                  marginTop: 16,
                },
              ]}
            >
              <View
                style={[
                  styles.bannerIcon,
                  { backgroundColor: colors.destructive, borderRadius: 999 },
                ]}
              >
                <Feather name="bell" size={16} color={colors.destructiveForeground} />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text
                  style={{
                    fontFamily: "Inter_600SemiBold",
                    fontSize: 14,
                    color: colors.foreground,
                  }}
                >
                  {expired.length + urgent.length} item
                  {expired.length + urgent.length === 1 ? "" : "s"} need attention
                </Text>
                <Text
                  style={{
                    fontFamily: "Inter_400Regular",
                    fontSize: 12,
                    color: colors.mutedForeground,
                    marginTop: 2,
                  }}
                >
                  Use them now or mark as consumed.
                </Text>
              </View>
            </View>
          </View>
        }
        renderItem={({ item: row }) => {
          if (row.kind === "header") {
            return (
              <View style={styles.sectionHeader}>
                <View
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: 999,
                    backgroundColor: row.tint,
                    marginRight: 8,
                  }}
                />
                <Text
                  style={{
                    fontFamily: "Inter_600SemiBold",
                    fontSize: 12,
                    color: colors.mutedForeground,
                    letterSpacing: 0.5,
                  }}
                >
                  {row.title.toUpperCase()}
                </Text>
              </View>
            );
          }
          return (
            <View style={{ paddingHorizontal: 16, paddingBottom: 10 }}>
              <FoodCard
                item={row.item}
                onPress={() => router.push(`/item/${row.item.id}`)}
              />
            </View>
          );
        }}
        ListEmptyComponent={
          <EmptyState
            icon="check-circle"
            title="All clear!"
            description="No items need urgent attention. Keep up the good food management."
          >
            <CustomButton
              label="Add new item"
              icon="plus"
              onPress={() => router.push("/(tabs)/add")}
            />
          </EmptyState>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderWidth: 1,
  },
  bannerIcon: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 10,
  },
});
