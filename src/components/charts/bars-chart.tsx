import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { G, Line, Rect, Text as SvgText } from "react-native-svg";

import { AppText } from "@/components/ui";
import { formatCurrency } from "@/lib/money";
import { useTheme } from "@/theme";
import type { MonthlyPoint } from "@/types/database";

export function BarsChart({ data, height = 220 }: { data: MonthlyPoint[]; height?: number }) {
  const { theme } = useTheme();
  const [width, setWidth] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);

  const padding = { top: 18, right: 8, bottom: 28, left: 8 };
  const plotW = Math.max(0, width - padding.left - padding.right);
  const plotH = height - padding.top - padding.bottom;
  const maxValue = Math.max(1, ...data.flatMap((point) => [point.income, point.expense]));
  const yAt = (value: number) => padding.top + (1 - value / maxValue) * plotH;

  const slot = data.length ? plotW / data.length : plotW;
  const barWidth = Math.max(5, Math.min(18, slot * 0.28));
  const gap = 3;

  return (
    <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)} style={{ width: "100%" }}>
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: theme.colors.income }]} />
          <AppText variant="small" color={theme.colors.textMuted} style={{ fontSize: 11.5 }}>
            Ingresos
          </AppText>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: theme.colors.expense }]} />
          <AppText variant="small" color={theme.colors.textMuted} style={{ fontSize: 11.5 }}>
            Gastos
          </AppText>
        </View>
      </View>
      {width > 0 ? (
        <Svg width={width} height={height}>
          {[0, 0.5, 1].map((ratio) => (
            <Line
              key={ratio}
              x1={padding.left}
              x2={width - padding.right}
              y1={yAt(maxValue * ratio)}
              y2={yAt(maxValue * ratio)}
              stroke={theme.colors.border}
              strokeWidth={1}
              strokeDasharray={ratio === 0 ? "0" : "4 6"}
              opacity={0.7}
            />
          ))}
          {data.map((point, index) => {
            const center = padding.left + slot * index + slot / 2;
            const incomeHeight = Math.max(2, (point.income / maxValue) * plotH);
            const expenseHeight = Math.max(2, (point.expense / maxValue) * plotH);
            const active = selected === index;
            return (
              <G key={point.month} onPress={() => setSelected(active ? null : index)}>
                <Rect
                  x={center - barWidth - gap / 2}
                  y={yAt(point.income)}
                  width={barWidth}
                  height={incomeHeight}
                  rx={3}
                  fill={theme.colors.income}
                  opacity={selected === null || active ? 1 : 0.4}
                />
                <Rect
                  x={center + gap / 2}
                  y={yAt(point.expense)}
                  width={barWidth}
                  height={expenseHeight}
                  rx={3}
                  fill={theme.colors.expense}
                  opacity={selected === null || active ? 1 : 0.4}
                />
                <SvgText
                  x={center}
                  y={height - 8}
                  fill={active ? theme.colors.text : theme.colors.textMuted}
                  fontSize={10.5}
                  fontFamily="Inter_500Medium"
                  textAnchor="middle"
                >
                  {point.label}
                </SvgText>
              </G>
            );
          })}
        </Svg>
      ) : null}
      {selected !== null && data[selected] ? (
        <View
          style={[
            styles.tooltip,
            { backgroundColor: theme.colors.surfaceRaised, borderColor: theme.colors.border },
          ]}
        >
          <AppText variant="smallStrong" color={theme.colors.textSecondary} style={{ fontSize: 11.5 }}>
            {data[selected].label}
          </AppText>
          <View style={styles.tooltipRow}>
            <View style={[styles.dot, { backgroundColor: theme.colors.income }]} />
            <AppText variant="small" color={theme.colors.textMuted} style={{ fontSize: 11.5 }}>
              Ingresos
            </AppText>
            <AppText variant="smallStrong" color={theme.colors.income} style={{ fontSize: 11.5 }}>
              {formatCurrency(data[selected].income)}
            </AppText>
          </View>
          <View style={styles.tooltipRow}>
            <View style={[styles.dot, { backgroundColor: theme.colors.expense }]} />
            <AppText variant="small" color={theme.colors.textMuted} style={{ fontSize: 11.5 }}>
              Gastos
            </AppText>
            <AppText variant="smallStrong" color={theme.colors.expense} style={{ fontSize: 11.5 }}>
              {formatCurrency(data[selected].expense)}
            </AppText>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  legend: { flexDirection: "row", gap: 16, marginBottom: 4 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  tooltip: {
    position: "absolute",
    top: 26,
    right: 8,
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    gap: 5,
    minWidth: 160,
  },
  tooltipRow: { flexDirection: "row", alignItems: "center", gap: 6, justifyContent: "space-between" },
});
