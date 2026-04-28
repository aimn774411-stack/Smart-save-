import React, { useMemo } from "react";
import { Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SimplePieChart, type PieSlice } from "@/components/SimplePieChart";
import { StatCard } from "@/components/StatCard";
import { useFood } from "@/context/FoodContext";
import { useTheme } from "@/context/ThemeContext";
import { CATEGORIES, getCategory } from "@/utils/categories";
import { getStatus } from "@/utils/dateHelper";

const ESTIMATED_VALUE_PER_ITEM = 4.5;

export default function StatsScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { items } = useFood();

  const summary = useMemo(() => {
    const total = items.length;
    const expired =
      items.filter((it) => getStatus(it.expiryDate) === "expired").length;
    const consumed = items.filter((it) => it.status === "consumed").length;
    const wasted = items.filter((it) => it.status === "wasted").length + expired;
    const fresh = items.filter(
      (it) => it.status === "active" && getStatus(it.expiryDate) !== "expired",
    ).length;
    const moneySaved = consumed * ESTIMATED_VALUE_PER_ITEM;
    return { total, expired, consumed, wasted, fresh, moneySaved };
  }, [items]);

  const categoryDistribution: PieSlice[] = useMemo(() => {
    const counts = new Map<string, number>();
    items.forEach((it) => {
      counts.set(it.category, (counts.get(it.category) ?? 0) + 1);
    });
    return CATEGORIES.filter((c) => (counts.get(c.id) ?? 0) > 0).map((c) => ({
      label: c.label,
      value: counts.get(c.id) ?? 0,
      color: c.color,
    }));
  }, [items]);

  const wasteRate =
    summary.total === 0
      ? 0
      : Math.round((summary.wasted / summary.total) * 100);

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
    >
      <Text
        style={{
          fontFamily: "Inter_500Medium",
          fontSize: 13,
          color: colors.mutedForeground,
          letterSpacing: 0.4,
        }}
      >
        YOUR IMPACT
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
        Statistics
      </Text>

      {/* Top Stats */}
      <View style={styles.statRow}>
        <StatCard
          icon="archive"
          label="Total tracked"
          value={summary.total}
          tint={colors.primary}
          background={colors.secondary}
        />
        <StatCard
          icon="check"
          label="Consumed"
          value={summary.consumed}
          tint={colors.success}
          background={"#eafaf1"}
        />
      </View>
      <View style={[styles.statRow, { marginTop: 10 }]}>
        <StatCard
          icon="alert-triangle"
          label="Wasted"
          value={summary.wasted}
          tint={colors.destructive}
          background={"#fbe5e1"}
          hint={`${wasteRate}% waste rate`}
        />
        <StatCard
          icon="dollar-sign"
          label="Money saved"
          value={`$${summary.moneySaved.toFixed(0)}`}
          tint={colors.warning}
          background={"#fff3d6"}
          hint="estimated value of consumed food"
        />
      </View>

      {/* Pie Chart */}
      <View
        style={[
          styles.chartCard,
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
            fontSize: 16,
            color: colors.foreground,
          }}
        >
          By category
        </Text>
        <Text
          style={{
            fontFamily: "Inter_400Regular",
            fontSize: 13,
            color: colors.mutedForeground,
            marginTop: 4,
            marginBottom: 18,
          }}
        >
          Breakdown of every item you've tracked
        </Text>

        <View style={styles.chartRow}>
          <SimplePieChart
            slices={categoryDistribution}
            size={170}
            centerLabel="items"
            centerValue={String(summary.total)}
          />
          <View style={{ flex: 1, marginLeft: 16, gap: 8 }}>
            {categoryDistribution.length === 0 ? (
              <Text
                style={{
                  fontFamily: "Inter_500Medium",
                  fontSize: 13,
                  color: colors.mutedForeground,
                }}
              >
                Add items to see the breakdown.
              </Text>
            ) : (
              categoryDistribution.map((slice) => {
                const cat = getCategory(
                  CATEGORIES.find((c) => c.label === slice.label)?.id ?? "other",
                );
                return (
                  <View key={slice.label} style={styles.legendRow}>
                    <View
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: 999,
                        backgroundColor: cat.color,
                        marginRight: 8,
                      }}
                    />
                    <Text
                      style={{
                        fontFamily: "Inter_500Medium",
                        fontSize: 13,
                        color: colors.foreground,
                        flex: 1,
                      }}
                      numberOfLines={1}
                    >
                      {slice.label}
                    </Text>
                    <Text
                      style={{
                        fontFamily: "Inter_600SemiBold",
                        fontSize: 13,
                        color: colors.mutedForeground,
                      }}
                    >
                      {slice.value}
                    </Text>
                  </View>
                );
              })
            )}
          </View>
        </View>
      </View>

      {/* Insight */}
      <View
        style={[
          styles.insight,
          {
            backgroundColor: colors.secondary,
            borderRadius: colors.radius,
          },
        ]}
      >
        <Text
          style={{
            fontFamily: "Inter_500Medium",
            fontSize: 12,
            color: colors.secondaryForeground,
            letterSpacing: 0.4,
          }}
        >
          INSIGHT
        </Text>
        <Text
          style={{
            fontFamily: "Inter_600SemiBold",
            fontSize: 15,
            color: colors.secondaryForeground,
            marginTop: 6,
            lineHeight: 22,
          }}
        >
          {summary.total === 0
            ? "Start tracking food items to see your impact on reducing waste."
            : wasteRate < 10
              ? `Excellent! Only ${wasteRate}% of your food is wasted. You're saving the planet one meal at a time.`
              : wasteRate < 25
                ? `Good progress! Try to use items before they expire to bring waste below 10%.`
                : `You've wasted ${wasteRate}% of tracked food. Check the Alerts tab daily to stay ahead of expiry dates.`}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  statRow: {
    flexDirection: "row",
    gap: 10,
  },
  chartCard: {
    marginTop: 20,
    padding: 18,
    borderWidth: 1,
  },
  chartRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  legendRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  insight: {
    marginTop: 16,
    padding: 18,
  },
});
