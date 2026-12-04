import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Circle, G } from "react-native-svg";

import { AppText } from "@/components/ui";
import { formatCurrency } from "@/lib/money";
import { useTheme } from "@/theme";
import type { CategoryTotal } from "@/types/database";

export function DonutChart({
  data,
  size = 190,
  strokeWidth = 26,
}: {
  data: CategoryTotal[];
  size?: number;
  strokeWidth?: number;
}) {
  const { theme } = useTheme();
  const [selected, setSelected] = useState<number | null>(null);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = data.reduce((acc, item) => acc + item.amount, 0);
  const active = selected !== null ? data[selected] : null;

  let offset = 0;
  const segments = data.map((item, index) => {
    const fraction = total > 0 ? item.amount / total : 0;
    const length = fraction * circumference;
    const segment = {
      item,
      index,
      length: Math.max(0, length - 2.5),
      offset,
    };
    offset += length;
    return segment;
  });

  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <Svg width={size} height={size}>
        <G rotation={-90} origin={`${size / 2}, ${size / 2}`}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={theme.colors.skeleton}
            strokeWidth={strokeWidth}
            fill="none"
          />
          {segments.map((segment) => (
            <Circle
              key={segment.item.categoryId ?? `cat-${segment.index}`}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke={segment.item.color}
              strokeWidth={selected === segment.index ? strokeWidth + 4 : strokeWidth}
              fill="none"
              strokeLinecap="butt"
              strokeDasharray={`${segment.length} ${circumference - segment.length}`}
              strokeDashoffset={-segment.offset}
              opacity={selected === null || selected === segment.index ? 1 : 0.35}
              onPress={() => setSelected(selected === segment.index ? null : segment.index)}
            />
          ))}
        </G>
      </Svg>
      <View style={styles.center} pointerEvents="none">
        <AppText variant="caption" color={theme.colors.textMuted}>
          {active ? active.name : "Total"}
        </AppText>
        <AppText variant="amount" style={{ fontSize: 20 }}>
          {formatCurrency(active ? active.amount : total, { compact: total > 99_999 })}
        </AppText>
        {active ? (
          <AppText variant="small" color={theme.colors.textMuted}>
            {active.percent.toFixed(1).replace(".", ",")} %
          </AppText>
        ) : (
          <AppText variant="small" color={theme.colors.textMuted}>
            {data.length} categorías
          </AppText>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { position: "absolute", alignItems: "center", gap: 1, maxWidth: 120 },
});
