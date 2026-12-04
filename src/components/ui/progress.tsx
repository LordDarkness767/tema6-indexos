import React from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Circle } from "react-native-svg";

import { clamp } from "@/lib/money";
import { useTheme } from "@/theme";
import { AppText } from "./text";

export function ProgressBar({
  percent,
  color,
  height = 8,
  trackColor,
}: {
  percent: number;
  color?: string;
  height?: number;
  trackColor?: string;
}) {
  const { theme } = useTheme();
  const value = clamp(percent, 0, 100);
  const fill = color ?? (value >= 100 ? theme.colors.expense : value >= 80 ? theme.colors.warning : theme.colors.primary);
  return (
    <View
      style={[
        styles.track,
        { height, borderRadius: height / 2, backgroundColor: trackColor ?? theme.colors.skeleton },
      ]}
    >
      <View
        style={{
          width: `${value}%`,
          height,
          borderRadius: height / 2,
          backgroundColor: fill,
        }}
      />
    </View>
  );
}

export function ProgressRing({
  percent,
  size = 64,
  strokeWidth = 7,
  color,
  label,
}: {
  percent: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  label?: string;
}) {
  const { theme } = useTheme();
  const value = clamp(percent, 0, 100);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dash = (value / 100) * circumference;
  const ringColor = color ?? (value >= 100 ? theme.colors.expense : theme.colors.primary);

  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={theme.colors.skeleton}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={ringColor}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference - dash}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <AppText
        variant="smallStrong"
        color={ringColor}
        style={{ fontSize: size > 80 ? 16 : 12 }}
      >
        {label ?? `${Math.round(value)}%`}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  track: { width: "100%", overflow: "hidden" },
});
