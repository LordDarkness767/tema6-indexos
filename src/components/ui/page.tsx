import React from "react";
import {
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
  type ViewStyle,
} from "react-native";

import { useTheme } from "@/theme";
import { AppText } from "./text";

export function Page({
  children,
  title,
  subtitle,
  eyebrow,
  actions,
  scroll = true,
  refreshing,
  onRefresh,
  contentStyle,
  maxWidth = 1320,
}: {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  actions?: React.ReactNode;
  scroll?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  contentStyle?: ViewStyle;
  maxWidth?: number;
}) {
  const { theme } = useTheme();
  const { width } = useWindowDimensions();
  const padding = width < 720 ? 16 : width < 1100 ? 24 : 32;

  const content = (
    <View
      style={[
        styles.inner,
        { maxWidth, paddingHorizontal: padding, paddingTop: width < 720 ? 18 : 26 },
        contentStyle,
      ]}
    >
      {title ? (
        <View style={styles.header}>
          <View style={{ flex: 1, gap: 3 }}>
            {eyebrow ? (
              <AppText variant="caption" color={theme.colors.primary}>
                {eyebrow}
              </AppText>
            ) : null}
            <AppText variant="h1">{title}</AppText>
            {subtitle ? (
              <AppText variant="small" color={theme.colors.textMuted}>
                {subtitle}
              </AppText>
            ) : null}
          </View>
          {actions ? <View style={styles.actions}>{actions}</View> : null}
        </View>
      ) : null}
      {children}
    </View>
  );

  if (!scroll) return content;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      contentContainerStyle={{ paddingBottom: 56 }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={Boolean(refreshing)}
            onRefresh={onRefresh}
            tintColor={theme.colors.primary}
            colors={[theme.colors.primary]}
          />
        ) : undefined
      }
    >
      {content}
    </ScrollView>
  );
}

export function Row({
  children,
  gap = 10,
  wrap,
  style,
  align = "center",
  justify = "flex-start",
}: {
  children: React.ReactNode;
  gap?: number;
  wrap?: boolean;
  style?: ViewStyle;
  align?: ViewStyle["alignItems"];
  justify?: ViewStyle["justifyContent"];
}) {
  return (
    <View
      style={[
        {
          flexDirection: "row",
          alignItems: align,
          justifyContent: justify,
          gap,
          flexWrap: wrap ? "wrap" : "nowrap",
          ...Platform.select({ web: { minWidth: 0 } as object }),
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  inner: { width: "100%", alignSelf: "center", gap: 22 },
  header: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 16,
    flexWrap: "wrap",
  },
  actions: { flexDirection: "row", gap: 10, alignItems: "center", flexWrap: "wrap" },
});
