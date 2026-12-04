import React from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";

import { useTheme } from "@/theme";
import { AppText } from "./text";

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  fullWidth = true,
}: {
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (value: T) => void;
  fullWidth?: boolean;
}) {
  const { theme } = useTheme();
  return (
    <View
      style={[
        styles.wrap,
        {
          backgroundColor: theme.colors.surfaceRaised,
          borderColor: theme.colors.border,
          alignSelf: fullWidth ? "stretch" : "flex-start",
        },
      ]}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            style={[
              styles.item,
              active && { backgroundColor: theme.colors.primarySoft },
              Platform.select({ web: { cursor: "pointer" } as object }),
            ]}
          >
            <AppText
              variant="smallStrong"
              color={active ? theme.colors.primary : theme.colors.textSecondary}
            >
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    borderRadius: 12,
    borderWidth: 1,
    padding: 4,
    gap: 2,
  },
  item: {
    flex: 1,
    minHeight: 36,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
  },
});
