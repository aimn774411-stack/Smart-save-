import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { useTheme } from "@/context/ThemeContext";
import type { FeatherIconName } from "@/utils/categories";

type Props = {
  icon: FeatherIconName;
  title: string;
  description?: string;
  children?: React.ReactNode;
};

export function EmptyState({ icon, title, description, children }: Props) {
  const { colors } = useTheme();
  return (
    <View style={styles.container}>
      <View
        style={[
          styles.iconWrap,
          {
            backgroundColor: colors.secondary,
            borderRadius: 999,
          },
        ]}
      >
        <Feather name={icon} size={28} color={colors.primary} />
      </View>
      <Text
        style={{
          fontFamily: "Inter_700Bold",
          fontSize: 18,
          color: colors.foreground,
          marginTop: 16,
          textAlign: "center",
        }}
      >
        {title}
      </Text>
      {description ? (
        <Text
          style={{
            fontFamily: "Inter_400Regular",
            fontSize: 14,
            color: colors.mutedForeground,
            marginTop: 6,
            textAlign: "center",
            paddingHorizontal: 24,
            lineHeight: 20,
          }}
        >
          {description}
        </Text>
      ) : null}
      {children ? <View style={{ marginTop: 20 }}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 48,
  },
  iconWrap: {
    width: 72,
    height: 72,
    alignItems: "center",
    justifyContent: "center",
  },
});
