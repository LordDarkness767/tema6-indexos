import React, { useMemo, useState } from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";

import { useTheme } from "@/theme";
import { Icon } from "./icon";
import { Input } from "./input";
import { Sheet } from "./sheet";
import { AppText } from "./text";

export type SelectOption = {
  value: string;
  label: string;
  description?: string;
  icon?: string;
  color?: string;
};

export function Select({
  label,
  value,
  options,
  onChange,
  placeholder = "Selecciona una opción",
  error,
  disabled,
  title,
  searchable = true,
}: {
  label?: string;
  value?: string | null;
  options: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  title?: string;
  searchable?: boolean;
}) {
  const { theme } = useTheme();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const selected = options.find((option) => option.value === value);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return options;
    return options.filter(
      (option) =>
        option.label.toLowerCase().includes(term) ||
        option.description?.toLowerCase().includes(term),
    );
  }, [options, query]);

  return (
    <View style={styles.wrap}>
      {label ? (
        <AppText variant="smallStrong" color={theme.colors.textSecondary} style={{ marginLeft: 2 }}>
          {label}
        </AppText>
      ) : null}
      <Pressable
        onPress={() => !disabled && setOpen(true)}
        style={[
          styles.trigger,
          {
            backgroundColor: theme.colors.surfaceRaised,
            borderColor: error ? theme.colors.expense : theme.colors.border,
            opacity: disabled ? 0.55 : 1,
          },
          Platform.select({ web: { cursor: disabled ? "default" : "pointer" } as object }),
        ]}
      >
        {selected?.icon ? (
          <View
            style={[
              styles.iconBox,
              { backgroundColor: (selected.color ?? theme.colors.primary) + "20" },
            ]}
          >
            <Icon name={selected.icon} size={17} color={selected.color ?? theme.colors.primary} />
          </View>
        ) : null}
        <View style={{ flex: 1 }}>
          <AppText
            variant={selected ? "body" : "body"}
            color={selected ? theme.colors.text : theme.colors.textMuted}
            numberOfLines={1}
          >
            {selected?.label ?? placeholder}
          </AppText>
          {selected?.description ? (
            <AppText variant="small" color={theme.colors.textMuted} numberOfLines={1}>
              {selected.description}
            </AppText>
          ) : null}
        </View>
        <Icon name="chevron-down" size={18} color={theme.colors.textMuted} />
      </Pressable>
      {error ? (
        <AppText variant="small" color={theme.colors.expense}>
          {error}
        </AppText>
      ) : null}

      <Sheet
        visible={open}
        onClose={() => {
          setOpen(false);
          setQuery("");
        }}
        title={title ?? label ?? "Selecciona"}
      >
        {searchable && options.length > 6 ? (
          <Input
            icon="search"
            placeholder="Buscar..."
            value={query}
            onChangeText={setQuery}
            autoCapitalize="none"
          />
        ) : null}
        <View style={{ gap: 6 }}>
          {filtered.length === 0 ? (
            <AppText variant="small" color={theme.colors.textMuted} align="center">
              No hay resultados
            </AppText>
          ) : (
            filtered.map((option) => {
              const active = option.value === value;
              return (
                <Pressable
                  key={option.value}
                  onPress={() => {
                    onChange(option.value);
                    setOpen(false);
                    setQuery("");
                  }}
                  style={[
                    styles.option,
                    {
                      backgroundColor: active ? theme.colors.primarySoft : theme.colors.surfaceRaised,
                      borderColor: active ? "rgba(45,212,167,0.35)" : theme.colors.border,
                    },
                    Platform.select({ web: { cursor: "pointer" } as object }),
                  ]}
                >
                  {option.icon ? (
                    <View
                      style={[
                        styles.iconBox,
                        { backgroundColor: (option.color ?? theme.colors.primary) + "20" },
                      ]}
                    >
                      <Icon
                        name={option.icon}
                        size={18}
                        color={option.color ?? theme.colors.primary}
                      />
                    </View>
                  ) : null}
                  <View style={{ flex: 1 }}>
                    <AppText variant="bodyStrong">{option.label}</AppText>
                    {option.description ? (
                      <AppText variant="small" color={theme.colors.textMuted}>
                        {option.description}
                      </AppText>
                    ) : null}
                  </View>
                  {active ? <Icon name="check" size={18} color={theme.colors.primary} /> : null}
                </Pressable>
              );
            })
          )}
        </View>
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 7, width: "100%" },
  trigger: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
  },
});
