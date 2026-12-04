import React from "react";
import { Platform, Pressable, StyleSheet, View, type ViewStyle } from "react-native";

import { useTheme } from "@/theme";
import { AppText } from "./text";

type CardProps = {
  children: React.ReactNode;
  style?: ViewStyle;
  padding?: number;
  onPress?: () => void;
  tone?: "default" | "primary" | "danger";
};

export function Card({ children, style, padding = 20, onPress, tone = "default" }: CardProps) {
  const { theme } = useTheme();
  const toneStyle =
    tone === "primary"
      ? { borderColor: "rgba(45,212,167,0.25)", backgroundColor: theme.colors.surfaceRaised }
      : tone === "danger"
        ? { borderColor: "rgba(248,113,113,0.25)" }
        : {};

  const content = (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          padding,
          ...theme.shadow.card,
        },
        toneStyle,
        style,
      ]}
    >
      {children}
    </View>
  );

  if (!onPress) return content;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        { opacity: pressed ? 0.85 : 1 },
        Platform.select({ web: { cursor: "pointer" } as object }),
      ]}
    >
      {content}
    </Pressable>
  );
}

export function SectionHeader({
  title,
  subtitle,
  actionLabel,
  onAction,
  style,
}: {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: ViewStyle;
}) {
  const { theme } = useTheme();
  return (
    <View style={[styles.sectionHeader, style]}>
      <View style={{ flex: 1, gap: 2 }}>
        <AppText variant="h3">{title}</AppText>
        {subtitle ? (
          <AppText variant="small" color={theme.colors.textMuted}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {actionLabel ? (
        <Pressable onPress={onAction} hitSlop={8}>
          <AppText variant="smallStrong" color={theme.colors.primary}>
            {actionLabel}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
});
