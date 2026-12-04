import React, { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import Svg, {
  Circle,
  G,
  Line,
  Path,
  Rect,
  Text as SvgText,
} from "react-native-svg";

import { formatCurrency } from "@/lib/money";
import { AppText } from "@/components/ui";
import { useTheme } from "@/theme";
import type { MonthlyPoint } from "@/types/database";

type SeriesKey = "income" | "expense" | "balance";

const SERIES_META: Record<SeriesKey, { label: string }> = {
  income: { label: "Ingresos" },
  expense: { label: "Gastos" },
  balance: { label: "Balance" },
};

export function TrendChart({
  data,
  series = ["income", "expense"],
  height = 230,
}: {
  data: MonthlyPoint[];
  series?: SeriesKey[];
  height?: number;
}) {
  const { theme } = useTheme();
  const [width, setWidth] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);

  const colors: Record<SeriesKey, string> = {
    income: theme.colors.income,
    expense: theme.colors.expense,
    balance: theme.colors.primary,
  };

  const padding = { top: 18, right: 12, bottom: 28, left: 12 };
  const plotW = Math.max(0, width - padding.left - padding.right);
  const plotH = height - padding.top - padding.bottom;

  const values = useMemo(
    () => data.flatMap((point) => series.map((key) => point[key])),
    [data, series],
  );
  const maxValue = Math.max(1, ...values);
  const minValue = Math.min(0, ...values);
  const span = maxValue - minValue || 1;
  const paddedMax = maxValue + span * 0.12;
  const paddedMin = minValue < 0 ? minValue - span * 0.12 : 0;

  const xAt = (index: number) => {
    if (data.length <= 1) return padding.left + plotW / 2;
    return padding.left + (index / (data.length - 1)) * plotW;
  };
  const yAt = (value: number) =>
    padding.top + ((paddedMax - value) / (paddedMax - paddedMin || 1)) * plotH;

  const linePath = (key: SeriesKey) =>
    data
      .map((point, index) => `${index === 0 ? "M" : "L"} ${xAt(index)} ${yAt(point[key])}`)
      .join(" ");

  const areaPath = (key: SeriesKey) => {
    if (!data.length) return "";
    const line = data
      .map((point, index) => `${index === 0 ? "M" : "L"} ${xAt(index)} ${yAt(point[key])}`)
      .join(" ");
    return `${line} L ${xAt(data.length - 1)} ${yAt(0)} L ${xAt(0)} ${yAt(0)} Z`;
  };

  const gridValues = [0, 0.25, 0.5, 0.75, 1].map(
    (ratio) => paddedMax - ratio * (paddedMax - paddedMin),
  );

  return (
    <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)} style={{ width: "100%" }}>
      <View style={styles.legend}>
        {series.map((key) => (
          <View key={key} style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: colors[key] }]} />
            <AppText variant="small" color={theme.colors.textMuted} style={{ fontSize: 11.5 }}>
              {SERIES_META[key].label}
            </AppText>
          </View>
        ))}
      </View>
      {width > 0 ? (
        <Svg width={width} height={height}>
          {gridValues.map((value, index) => (
            <G key={index}>
              <Line
                x1={padding.left}
                x2={width - padding.right}
                y1={yAt(value)}
                y2={yAt(value)}
                stroke={theme.colors.border}
                strokeWidth={1}
                strokeDasharray={index === gridValues.length - 1 ? "0" : "4 6"}
                opacity={0.7}
              />
            </G>
          ))}

          {series.includes("income") ? (
            <Path d={areaPath("income")} fill={theme.colors.income} opacity={0.07} />
          ) : null}

          {series.map((key) => (
            <Path
              key={key}
              d={linePath(key)}
              stroke={colors[key]}
              strokeWidth={2.4}
              fill="none"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          ))}

          {data.map((point, index) => {
            const x = xAt(index);
            const showLabel = data.length <= 7 || index % Math.ceil(data.length / 7) === 0;
            return (
              <G key={`${point.month}-${index}`}>
                <Rect
                  x={x - (plotW / Math.max(data.length, 1)) / 2}
                  y={padding.top}
                  width={plotW / Math.max(data.length, 1)}
                  height={plotH}
                  fill="transparent"
                  onPress={() => setSelected(selected === index ? null : index)}
                />
                {showLabel ? (
                  <SvgText
                    x={x}
                    y={height - 8}
                    fill={theme.colors.textMuted}
                    fontSize={10.5}
                    fontFamily="Inter_500Medium"
                    textAnchor="middle"
                  >
                    {point.label}
                  </SvgText>
                ) : null}
              </G>
            );
          })}

          {selected !== null && data[selected] ? (
            <G>
              <Line
                x1={xAt(selected)}
                x2={xAt(selected)}
                y1={padding.top}
                y2={padding.top + plotH}
                stroke={theme.colors.borderStrong}
                strokeWidth={1}
                strokeDasharray="3 4"
              />
              {series.map((key) => (
                <Circle
                  key={key}
                  cx={xAt(selected)}
                  cy={yAt(data[selected][key])}
                  r={4.5}
                  fill={theme.colors.surface}
                  stroke={colors[key]}
                  strokeWidth={2.5}
                />
              ))}
            </G>
          ) : null}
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
          {series.map((key) => (
            <View key={key} style={styles.tooltipRow}>
              <View style={[styles.dot, { backgroundColor: colors[key] }]} />
              <AppText variant="small" color={theme.colors.textMuted} style={{ fontSize: 11.5 }}>
                {SERIES_META[key].label}
              </AppText>
              <AppText variant="smallStrong" color={colors[key]} style={{ fontSize: 11.5 }}>
                {formatCurrency(data[selected][key])}
              </AppText>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  legend: { flexDirection: "row", gap: 16, marginBottom: 4, flexWrap: "wrap" },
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
    minWidth: 150,
  },
  tooltipRow: { flexDirection: "row", alignItems: "center", gap: 6, justifyContent: "space-between" },
});
