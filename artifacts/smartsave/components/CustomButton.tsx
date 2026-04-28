import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useTheme } from "@/context/ThemeContext";
import type { FeatherIconName } from "@/utils/categories";

type Variant = "primary" | "secondary" | "ghost" | "destructive";
type Size = "sm" | "md" | "lg";

type Props = {
  label: string;
  onPress: () => void;
  variant?: Variant;
  size?: Size;
  icon?: FeatherIconName;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
};

export function CustomButton({
  label,
  onPress,
  variant = "primary",
  size = "md",
  icon,
  loading = false,
  disabled = false,
  fullWidth = false,
}: Props) {
  const { colors } = useTheme();

  const palettes: Record<Variant, { bg: string; fg: string; border?: string }> = {
    primary: { bg: colors.primary, fg: colors.primaryForeground },
    secondary: {
      bg: colors.secondary,
      fg: colors.secondaryForeground,
    },
    ghost: {
      bg: "transparent",
      fg: colors.foreground,
      border: colors.border,
    },
    destructive: {
      bg: colors.destructive,
      fg: colors.destructiveForeground,
    },
  };

  const sizes: Record<Size, { padV: number; padH: number; font: number; iconSize: number }> = {
    sm: { padV: 8, padH: 12, font: 13, iconSize: 14 },
    md: { padV: 14, padH: 18, font: 15, iconSize: 17 },
    lg: { padV: 18, padH: 22, font: 17, iconSize: 19 },
  };

  const p = palettes[variant];
  const s = sizes[size];
  const isDisabled = disabled || loading;

  const handlePress = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
    }
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: p.bg,
          borderColor: p.border ?? "transparent",
          borderWidth: p.border ? 1 : 0,
          borderRadius: colors.radius,
          paddingVertical: s.padV,
          paddingHorizontal: s.padH,
          opacity: isDisabled ? 0.5 : pressed ? 0.85 : 1,
          transform: [{ scale: pressed && !isDisabled ? 0.98 : 1 }],
          width: fullWidth ? "100%" : undefined,
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={p.fg} size="small" />
      ) : (
        <View style={styles.row}>
          {icon ? (
            <Feather name={icon} size={s.iconSize} color={p.fg} style={{ marginRight: 8 }} />
          ) : null}
          <Text
            style={{
              color: p.fg,
              fontSize: s.font,
              fontFamily: "Inter_600SemiBold",
            }}
          >
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    justifyContent: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
});
