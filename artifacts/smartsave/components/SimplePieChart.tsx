import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, G, Path } from "react-native-svg";

import { useTheme } from "@/context/ThemeContext";

export type PieSlice = {
  label: string;
  value: number;
  color: string;
};

type Props = {
  slices: PieSlice[];
  size?: number;
  centerLabel?: string;
  centerValue?: string;
};

function polarToCartesian(cx: number, cy: number, r: number, angle: number) {
  const rad = ((angle - 90) * Math.PI) / 180.0;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function arcPath(
  cx: number,
  cy: number,
  rOuter: number,
  rInner: number,
  startAngle: number,
  endAngle: number,
): string {
  const startOuter = polarToCartesian(cx, cy, rOuter, endAngle);
  const endOuter = polarToCartesian(cx, cy, rOuter, startAngle);
  const startInner = polarToCartesian(cx, cy, rInner, startAngle);
  const endInner = polarToCartesian(cx, cy, rInner, endAngle);
  const largeArc = endAngle - startAngle <= 180 ? "0" : "1";
  return [
    "M", startOuter.x, startOuter.y,
    "A", rOuter, rOuter, 0, largeArc, 0, endOuter.x, endOuter.y,
    "L", startInner.x, startInner.y,
    "A", rInner, rInner, 0, largeArc, 1, endInner.x, endInner.y,
    "Z",
  ].join(" ");
}

export function SimplePieChart({
  slices,
  size = 180,
  centerLabel,
  centerValue,
}: Props) {
  const { colors } = useTheme();
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const cx = size / 2;
  const cy = size / 2;
  const rOuter = size / 2 - 4;
  const rInner = rOuter * 0.62;

  if (total === 0) {
    return (
      <View style={[styles.wrap, { width: size, height: size }]}>
        <Svg width={size} height={size}>
          <Circle cx={cx} cy={cy} r={rOuter} fill={colors.muted} />
          <Circle cx={cx} cy={cy} r={rInner} fill={colors.background} />
        </Svg>
        <View style={styles.center} pointerEvents="none">
          <Text
            style={{
              fontFamily: "Inter_700Bold",
              fontSize: 22,
              color: colors.mutedForeground,
            }}
          >
            0
          </Text>
          <Text
            style={{
              fontFamily: "Inter_400Regular",
              fontSize: 11,
              color: colors.mutedForeground,
              marginTop: 2,
            }}
          >
            no data
          </Text>
        </View>
      </View>
    );
  }

  let cursor = 0;

  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        <G>
          {slices.map((slice) => {
            const fraction = slice.value / total;
            const start = cursor * 360;
            cursor += fraction;
            const end = cursor * 360;
            // Avoid full-circle path issue when single slice
            const adjustedEnd = end - start >= 360 ? start + 359.999 : end;
            return (
              <Path
                key={slice.label}
                d={arcPath(cx, cy, rOuter, rInner, start, adjustedEnd)}
                fill={slice.color}
              />
            );
          })}
        </G>
      </Svg>
      <View style={styles.center} pointerEvents="none">
        <Text
          style={{
            fontFamily: "Inter_700Bold",
            fontSize: 26,
            color: colors.foreground,
          }}
        >
          {centerValue ?? total}
        </Text>
        {centerLabel ? (
          <Text
            style={{
              fontFamily: "Inter_500Medium",
              fontSize: 11,
              color: colors.mutedForeground,
              marginTop: 2,
              letterSpacing: 0.4,
            }}
          >
            {centerLabel.toUpperCase()}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    justifyContent: "center",
  },
  center: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
});
