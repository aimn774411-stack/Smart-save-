import { Feather } from "@expo/vector-icons";
import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { useTheme } from "@/context/ThemeContext";
import { CATEGORIES, type CategoryId } from "@/utils/categories";

type Props = {
  value: CategoryId | "all";
  onChange: (id: CategoryId | "all") => void;
};

export function CategoryChips({ value, onChange }: Props) {
  const { colors } = useTheme();

  const items: { id: CategoryId | "all"; label: string }[] = [
    { id: "all", label: "All" },
    ...CATEGORIES.map((c) => ({ id: c.id, label: c.label })),
  ];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {items.map((it) => {
        const active = value === it.id;
        const cat = CATEGORIES.find((c) => c.id === it.id);
        return (
          <Pressable
            key={it.id}
            onPress={() => onChange(it.id)}
            style={({ pressed }) => [
              styles.chip,
              {
                backgroundColor: active
                  ? colors.primary
                  : colors.card,
                borderColor: active ? colors.primary : colors.border,
                borderRadius: 999,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            {cat ? (
              <Feather
                name={cat.icon}
                size={13}
                color={active ? colors.primaryForeground : colors.mutedForeground}
                style={{ marginRight: 6 }}
              />
            ) : null}
            <Text
              style={{
                color: active
                  ? colors.primaryForeground
                  : colors.foreground,
                fontFamily: active ? "Inter_600SemiBold" : "Inter_500Medium",
                fontSize: 13,
              }}
            >
              {it.label}
            </Text>
          </Pressable>
        );
      })}
      <View style={{ width: 8 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: 16,
    gap: 8,
    alignItems: "center",
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
  },
});
