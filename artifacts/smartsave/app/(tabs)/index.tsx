import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CategoryChips } from "@/components/CategoryChips";
import { CustomButton } from "@/components/CustomButton";
import { EmptyState } from "@/components/EmptyState";
import { FoodCard } from "@/components/FoodCard";
import { SearchBar } from "@/components/SearchBar";
import { useFood } from "@/context/FoodContext";
import { useTheme } from "@/context/ThemeContext";
import { type CategoryId } from "@/utils/categories";
import { daysUntil } from "@/utils/dateHelper";

export default function HomeScreen() {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { items, loading, refresh } = useFood();
  const [search, setSearch] = useState<string>("");
  const [category, setCategory] = useState<CategoryId | "all">("all");
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const filtered = useMemo(() => {
    return items
      .filter((it) => it.status === "active")
      .filter((it) =>
        category === "all" ? true : it.category === category,
      )
      .filter((it) =>
        search.trim().length === 0
          ? true
          : it.name.toLowerCase().includes(search.trim().toLowerCase()),
      );
  }, [items, category, search]);

  const expiringSoon = useMemo(
    () =>
      items.filter(
        (it) => it.status === "active" && daysUntil(it.expiryDate) <= 3,
      ).length,
    [items],
  );

  const fresh = useMemo(
    () =>
      items.filter(
        (it) => it.status === "active" && daysUntil(it.expiryDate) > 3,
      ).length,
    [items],
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const webBottomInset = Platform.OS === "web" ? 100 : 100;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View style={{ paddingHorizontal: 16, paddingBottom: 10 }}>
            <FoodCard
              item={item}
              onPress={() => router.push(`/item/${item.id}`)}
            />
          </View>
        )}
        contentContainerStyle={{
          paddingTop: insets.top + webTopInset,
          paddingBottom: webBottomInset,
        }}
        ListHeaderComponent={
          <View>
            <View style={styles.headerWrap}>
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontFamily: "Inter_500Medium",
                    fontSize: 13,
                    color: colors.mutedForeground,
                    letterSpacing: 0.4,
                  }}
                >
                  YOUR KITCHEN
                </Text>
                <Text
                  style={{
                    fontFamily: "Inter_700Bold",
                    fontSize: 28,
                    color: colors.foreground,
                    marginTop: 2,
                  }}
                >
                  SmartSave
                </Text>
              </View>
              <Pressable
                onPress={() => router.push("/(tabs)/add")}
                style={({ pressed }) => [
                  styles.addBtn,
                  {
                    backgroundColor: colors.primary,
                    borderRadius: 999,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <Feather name="plus" size={20} color={colors.primaryForeground} />
              </Pressable>
            </View>

            <View style={styles.summaryRow}>
              <View
                style={[
                  styles.summary,
                  {
                    backgroundColor: isDark
                      ? colors.card
                      : "#fff5f0",
                    borderColor: colors.border,
                    borderRadius: colors.radius,
                  },
                ]}
              >
                <Feather
                  name="alert-circle"
                  size={16}
                  color={colors.destructive}
                />
                <View style={{ marginLeft: 10 }}>
                  <Text
                    style={{
                      fontFamily: "Inter_700Bold",
                      fontSize: 18,
                      color: colors.foreground,
                    }}
                  >
                    {expiringSoon}
                  </Text>
                  <Text
                    style={{
                      fontFamily: "Inter_500Medium",
                      fontSize: 11,
                      color: colors.mutedForeground,
                      letterSpacing: 0.3,
                    }}
                  >
                    EXPIRING
                  </Text>
                </View>
              </View>
              <View
                style={[
                  styles.summary,
                  {
                    backgroundColor: isDark ? colors.card : "#eafaf1",
                    borderColor: colors.border,
                    borderRadius: colors.radius,
                  },
                ]}
              >
                <Feather name="check-circle" size={16} color={colors.success} />
                <View style={{ marginLeft: 10 }}>
                  <Text
                    style={{
                      fontFamily: "Inter_700Bold",
                      fontSize: 18,
                      color: colors.foreground,
                    }}
                  >
                    {fresh}
                  </Text>
                  <Text
                    style={{
                      fontFamily: "Inter_500Medium",
                      fontSize: 11,
                      color: colors.mutedForeground,
                      letterSpacing: 0.3,
                    }}
                  >
                    FRESH
                  </Text>
                </View>
              </View>
            </View>

            <View style={{ paddingHorizontal: 16, marginTop: 6, marginBottom: 12 }}>
              <SearchBar value={search} onChangeText={setSearch} />
            </View>
            <View style={{ marginBottom: 12 }}>
              <CategoryChips value={category} onChange={setCategory} />
            </View>
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <View style={{ paddingTop: 40, alignItems: "center" }}>
              <ActivityIndicator color={colors.primary} />
            </View>
          ) : items.length === 0 ? (
            <EmptyState
              icon="shopping-bag"
              title="No food tracked yet"
              description="Add your first grocery item to start tracking expiry dates and reduce food waste."
            >
              <CustomButton
                label="Add your first item"
                icon="plus"
                onPress={() => router.push("/(tabs)/add")}
              />
            </EmptyState>
          ) : (
            <EmptyState
              icon="search"
              title="No matches"
              description="Try a different search term or category filter."
            />
          )
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerWrap: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
  },
  addBtn: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 16,
  },
  summary: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderWidth: 1,
  },
});
