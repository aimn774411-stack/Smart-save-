import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React, { useMemo } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CustomButton } from "@/components/CustomButton";
import { useFood } from "@/context/FoodContext";
import { useTheme } from "@/context/ThemeContext";
import { getCategory } from "@/utils/categories";
import { formatDate, formatRelative, getStatus } from "@/utils/dateHelper";

export default function ItemDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { items, removeItem, setStatus } = useFood();

  const item = useMemo(
    () => items.find((it) => String(it.id) === String(id)) ?? null,
    [items, id],
  );

  if (!item) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.background,
        }}
      >
        <Text
          style={{
            fontFamily: "Inter_500Medium",
            color: colors.mutedForeground,
          }}
        >
          Item not found
        </Text>
      </View>
    );
  }

  const cat = getCategory(item.category);
  const status = getStatus(item.expiryDate);

  const handleDelete = () => {
    if (Platform.OS === "web") {
      const ok = window.confirm("Delete this item?");
      if (ok) {
        removeItem(item.id);
        router.back();
      }
      return;
    }
    Alert.alert("Delete item?", "This action cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          removeItem(item.id);
          router.back();
        },
      },
    ]);
  };

  const handleConsumed = async () => {
    await setStatus(item.id, "consumed");
    router.back();
  };

  const handleWasted = async () => {
    await setStatus(item.id, "wasted");
    router.back();
  };

  const statusBg =
    status === "expired" || status === "urgent"
      ? colors.destructive
      : status === "soon"
        ? colors.warning
        : colors.success;

  return (
    <>
      <Stack.Screen
        options={{
          title: item.name,
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.foreground,
          headerTitleStyle: {
            fontFamily: "Inter_600SemiBold",
          },
        }}
      />
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.background }}
        contentContainerStyle={{
          paddingBottom: insets.bottom + 32,
        }}
      >
        {item.imageUri ? (
          <Image
            source={{ uri: item.imageUri }}
            style={{ width: "100%", aspectRatio: 1.5 }}
            contentFit="cover"
          />
        ) : (
          <View
            style={{
              width: "100%",
              aspectRatio: 1.7,
              backgroundColor: cat.background,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Feather name={cat.icon} size={64} color={cat.color} />
          </View>
        )}

        <View style={{ padding: 20 }}>
          <View
            style={{
              alignSelf: "flex-start",
              backgroundColor: statusBg,
              paddingHorizontal: 10,
              paddingVertical: 4,
              borderRadius: 999,
              marginBottom: 12,
            }}
          >
            <Text
              style={{
                color: "#fff",
                fontFamily: "Inter_600SemiBold",
                fontSize: 11,
                letterSpacing: 0.5,
              }}
            >
              {formatRelative(item.expiryDate).toUpperCase()}
            </Text>
          </View>

          <Text
            style={{
              fontFamily: "Inter_700Bold",
              fontSize: 28,
              color: colors.foreground,
            }}
          >
            {item.name}
          </Text>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginTop: 6,
              marginBottom: 24,
            }}
          >
            <Feather name={cat.icon} size={14} color={cat.color} />
            <Text
              style={{
                fontFamily: "Inter_500Medium",
                fontSize: 14,
                color: cat.color,
                marginLeft: 6,
              }}
            >
              {cat.label}
            </Text>
          </View>

          <View
            style={[
              styles.detailGrid,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderRadius: colors.radius,
              },
            ]}
          >
            <DetailRow
              icon="shopping-cart"
              label="Purchased"
              value={formatDate(item.purchaseDate)}
            />
            <View style={{ height: 1, backgroundColor: colors.border, marginHorizontal: 16 }} />
            <DetailRow
              icon="calendar"
              label="Expires"
              value={formatDate(item.expiryDate)}
            />
            <View style={{ height: 1, backgroundColor: colors.border, marginHorizontal: 16 }} />
            <DetailRow
              icon="activity"
              label="Status"
              value={
                item.status === "active"
                  ? "Active"
                  : item.status === "consumed"
                    ? "Consumed"
                    : "Wasted"
              }
            />
          </View>

          <View style={{ marginTop: 24, gap: 10 }}>
            <CustomButton
              label="Mark as consumed"
              icon="check-circle"
              onPress={handleConsumed}
              fullWidth
              size="lg"
            />
            <View style={{ flexDirection: "row", gap: 10 }}>
              <View style={{ flex: 1 }}>
                <CustomButton
                  label="Mark as wasted"
                  icon="x-circle"
                  onPress={handleWasted}
                  variant="secondary"
                  fullWidth
                />
              </View>
              <View style={{ flex: 1 }}>
                <CustomButton
                  label="Delete"
                  icon="trash-2"
                  onPress={handleDelete}
                  variant="destructive"
                  fullWidth
                />
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </>
  );
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: React.ComponentProps<typeof Feather>["name"];
  label: string;
  value: string;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.detailRow}>
      <View
        style={[
          styles.detailIcon,
          { backgroundColor: colors.secondary, borderRadius: 10 },
        ]}
      >
        <Feather name={icon} size={15} color={colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontFamily: "Inter_500Medium",
            fontSize: 12,
            color: colors.mutedForeground,
            letterSpacing: 0.4,
          }}
        >
          {label.toUpperCase()}
        </Text>
        <Text
          style={{
            fontFamily: "Inter_600SemiBold",
            fontSize: 15,
            color: colors.foreground,
            marginTop: 2,
          }}
        >
          {value}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  detailGrid: {
    borderWidth: 1,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
  },
  detailIcon: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
});
