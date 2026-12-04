import React from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";

import { useTheme } from "@/theme";

export function Skeleton({ height = 16, width = "100%", radius = 8, style }: {
  height?: number;
  width?: number | `${number}%`;
  radius?: number;
  style?: ViewStyle;
}) {
  const { theme } = useTheme();
  return (
    <View
      style={[
        { height, width, borderRadius: radius, backgroundColor: theme.colors.skeleton },
        style,
      ]}
    />
  );
}

export function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <View style={{ gap: 10 }}>
      {Array.from({ length: rows }).map((_, index) => (
        <View key={index} style={styles.row}>
          <Skeleton height={42} width={42} radius={12} />
          <View style={{ flex: 1, gap: 8 }}>
            <Skeleton height={13} width="55%" />
            <Skeleton height={11} width="35%" />
          </View>
          <Skeleton height={16} width={72} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 8 },
});
