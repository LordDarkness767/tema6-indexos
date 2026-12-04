import React from "react";
import { StyleSheet, View } from "react-native";

import { useTheme } from "@/theme";
import { Button } from "./button";
import { Icon } from "./icon";
import { AppText } from "./text";

export function EmptyState({
  icon = "sparkles",
  title,
  description,
  actionLabel,
  onAction,
}: {
  icon?: string;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const { theme } = useTheme();
  return (
    <View style={styles.wrap}>
      <View style={[styles.icon, { backgroundColor: theme.colors.primarySoft }]}>
        <Icon name={icon} size={26} color={theme.colors.primary} />
      </View>
      <AppText variant="h3" align="center">
        {title}
      </AppText>
      {description ? (
        <AppText variant="small" color={theme.colors.textMuted} align="center" style={{ maxWidth: 360 }}>
          {description}
        </AppText>
      ) : null}
      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} icon="plus" size="sm" />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
    paddingHorizontal: 20,
    gap: 10,
  },
  icon: {
    width: 54,
    height: 54,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
});
