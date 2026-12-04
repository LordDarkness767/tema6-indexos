import React, { useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  View,
  type ViewStyle,
} from "react-native";

import { useTheme } from "@/theme";
import { Icon } from "./icon";
import { AppText } from "./text";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "soft";
type Size = "sm" | "md" | "lg";

type Props = {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  icon?: string;
  iconRight?: string;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
  type?: "button" | "submit";
};

export function Button({
  label,
  onPress,
  variant = "primary",
  size = "md",
  icon,
  iconRight,
  loading,
  disabled,
  fullWidth,
  style,
}: Props) {
  const { theme } = useTheme();
  const [hovered, setHovered] = useState(false);
  const isDisabled = disabled || loading;

  const palette = {
    primary: {
      background: hovered ? theme.colors.primaryStrong : theme.colors.primary,
      border: theme.colors.primary,
      text: theme.colors.onPrimary,
    },
    secondary: {
      background: hovered ? theme.colors.surfaceHover : theme.colors.surface,
      border: theme.colors.borderStrong,
      text: theme.colors.text,
    },
    ghost: {
      background: hovered ? theme.colors.surfaceHover : "transparent",
      border: "transparent",
      text: theme.colors.textSecondary,
    },
    danger: {
      background: hovered ? "rgba(248,113,113,0.2)" : theme.colors.expenseSoft,
      border: "rgba(248,113,113,0.32)",
      text: theme.colors.expense,
    },
    soft: {
      background: hovered ? theme.colors.primarySoft : theme.colors.surfaceRaised,
      border: theme.colors.border,
      text: theme.colors.primary,
    },
  }[variant];

  const sizes: Record<Size, { height: number; padding: number; font: number }> = {
    sm: { height: 38, padding: 14, font: 13 },
    md: { height: 46, padding: 18, font: 14 },
    lg: { height: 52, padding: 22, font: 15 },
  };
  const dims = sizes[size];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      disabled={isDisabled}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      style={[
        styles.base,
        {
          height: dims.height,
          paddingHorizontal: dims.padding,
          backgroundColor: palette.background,
          borderColor: palette.border,
          opacity: isDisabled ? 0.5 : 1,
          alignSelf: fullWidth ? "stretch" : "flex-start",
          ...Platform.select({ web: { cursor: isDisabled ? "default" : "pointer" } as object }),
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={palette.text} />
      ) : (
        <>
          {icon ? <Icon name={icon} size={size === "sm" ? 16 : 18} color={palette.text} /> : null}
          <AppText
            style={{ color: palette.text, fontSize: dims.font, fontFamily: "Inter_600SemiBold" }}
            numberOfLines={1}
          >
            {label}
          </AppText>
          {iconRight ? (
            <Icon name={iconRight} size={size === "sm" ? 16 : 18} color={palette.text} />
          ) : null}
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
});
