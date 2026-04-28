import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { useTheme } from "@/context/ThemeContext";
import type { FeatherIconName } from "@/utils/categories";

type Props = {
  icon: FeatherIconName;
  label: string;
  value: string | number;
  tint: string;
  background: string;
  hint?: string;
};

export function StatCard({ icon, label, value, tint, background, hint }: Props) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: colors.radius,
        },
      ]}
    >
      <View
        style={[
          styles.iconWrap,
          { backgroundColor: background, borderRadius: 12 },
        ]}
      >
        <Feather name={icon} size={18} color={tint} />
      </View>
      <Text
        style={{
          fontFamily: "Inter_500Medium",
          fontSize: 12,
          color: colors.mutedForeground,
          marginTop: 14,
          letterSpacing: 0.3,
        }}
      >
        {label.toUpperCase()}
      </Text>
      <Text
        style={{
          fontFamily: "Inter_700Bold",
          fontSize: 26,
          color: colors.foreground,
          marginTop: 2,
        }}
      >
        {value}
      </Text>
      {hint ? (
        <Text
          style={{
            fontFamily: "Inter_400Regular",
            fontSize: 12,
            color: colors.mutedForeground,
            marginTop: 4,
          }}
        >
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderWidth: 1,
    padding: 14,
    minHeight: 130,
  },
  iconWrap: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
});
