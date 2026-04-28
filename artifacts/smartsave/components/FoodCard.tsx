import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useTheme } from "@/context/ThemeContext";
import type { FoodItem } from "@/database/foodService";
import { formatRelative, getStatus } from "@/utils/dateHelper";
import { getCategory } from "@/utils/categories";

type Props = {
  item: FoodItem;
  onPress?: () => void;
  onLongPress?: () => void;
};

export function FoodCard({ item, onPress, onLongPress }: Props) {
  const { colors } = useTheme();
  const cat = getCategory(item.category);
  const status = getStatus(item.expiryDate);

  const statusPalette = {
    expired: { bg: colors.destructive, fg: colors.destructiveForeground, label: "Expired" },
    urgent: { bg: colors.destructive, fg: colors.destructiveForeground, label: "Urgent" },
    soon: { bg: colors.warning, fg: colors.warningForeground, label: "Soon" },
    fresh: { bg: colors.success, fg: colors.successForeground, label: "Fresh" },
  }[status];

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: colors.radius,
          opacity: pressed ? 0.92 : 1,
          transform: [{ scale: pressed ? 0.99 : 1 }],
        },
      ]}
    >
      <View style={styles.row}>
        {item.imageUri ? (
          <Image
            source={{ uri: item.imageUri }}
            style={[styles.thumb, { borderRadius: colors.radius - 4 }]}
            contentFit="cover"
          />
        ) : (
          <View
            style={[
              styles.thumb,
              {
                backgroundColor: cat.background,
                borderRadius: colors.radius - 4,
                alignItems: "center",
                justifyContent: "center",
              },
            ]}
          >
            <Feather name={cat.icon} size={26} color={cat.color} />
          </View>
        )}

        <View style={styles.body}>
          <View style={styles.headerRow}>
            <Text
              numberOfLines={1}
              style={{
                fontFamily: "Inter_700Bold",
                fontSize: 16,
                color: colors.foreground,
                flex: 1,
                marginRight: 8,
              }}
            >
              {item.name}
            </Text>
            <View
              style={{
                backgroundColor: statusPalette.bg,
                paddingHorizontal: 8,
                paddingVertical: 3,
                borderRadius: 999,
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter_600SemiBold",
                  fontSize: 10,
                  letterSpacing: 0.5,
                  color: statusPalette.fg,
                }}
              >
                {statusPalette.label.toUpperCase()}
              </Text>
            </View>
          </View>

          <View style={styles.metaRow}>
            <View
              style={[
                styles.tag,
                { backgroundColor: cat.background },
              ]}
            >
              <Text
                style={{
                  fontFamily: "Inter_500Medium",
                  fontSize: 11,
                  color: cat.color,
                }}
              >
                {cat.label}
              </Text>
            </View>
            <Text
              style={{
                fontFamily: "Inter_500Medium",
                fontSize: 13,
                color:
                  status === "expired" || status === "urgent"
                    ? colors.destructive
                    : status === "soon"
                      ? colors.warning
                      : colors.mutedForeground,
              }}
            >
              {formatRelative(item.expiryDate)}
            </Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 12,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  thumb: {
    width: 60,
    height: 60,
  },
  body: {
    flex: 1,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
});
