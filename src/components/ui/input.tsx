import React, { forwardRef, useState } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";

import { useTheme } from "@/theme";
import { Icon } from "./icon";
import { AppText } from "./text";

type Props = TextInputProps & {
  label?: string;
  error?: string;
  hint?: string;
  icon?: string;
  prefix?: string;
  secure?: boolean;
  rightLabel?: string;
  onRightPress?: () => void;
};

export const Input = forwardRef<React.ComponentRef<typeof TextInput>, Props>(function Input(
  {
    label,
    error,
    hint,
    icon,
    prefix,
    secure,
    rightLabel,
    onRightPress,
    style,
    onFocus,
    onBlur,
    ...rest
  },
  ref,
) {
  const { theme } = useTheme();
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);

  return (
    <View style={styles.wrapper}>
      {label ? (
        <AppText variant="smallStrong" color={theme.colors.textSecondary} style={styles.label}>
          {label}
        </AppText>
      ) : null}
      <View
        style={[
          styles.field,
          {
            backgroundColor: theme.colors.surfaceRaised,
            borderColor: error ? theme.colors.expense : focused ? theme.colors.primary : theme.colors.border,
          },
          focused && { borderWidth: 1.5 },
        ]}
      >
        {icon ? <Icon name={icon} size={18} color={theme.colors.textMuted} /> : null}
        {prefix ? (
          <AppText variant="bodyStrong" color={theme.colors.textSecondary}>
            {prefix}
          </AppText>
        ) : null}
        <TextInput
          ref={ref}
          {...rest}
          secureTextEntry={secure ? !visible : rest.secureTextEntry}
          placeholderTextColor={theme.colors.textMuted}
          selectionColor={theme.colors.primary}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[
            styles.input,
            { color: theme.colors.text },
            Platform.select({ web: { outlineStyle: "none" } as object }),
            style,
          ]}
        />
        {secure ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
            onPress={() => setVisible((current) => !current)}
            hitSlop={8}
          >
            <Icon name={visible ? "eye-off" : "eye"} size={19} color={theme.colors.textMuted} />
          </Pressable>
        ) : null}
        {rightLabel ? (
          <Pressable onPress={onRightPress} hitSlop={8}>
            <AppText variant="smallStrong" color={theme.colors.primary}>
              {rightLabel}
            </AppText>
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <AppText variant="small" color={theme.colors.expense}>
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="small" color={theme.colors.textMuted}>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
});

export const TextArea = forwardRef<React.ComponentRef<typeof TextInput>, Props>(function TextArea(props, ref) {
  return <Input ref={ref} multiline numberOfLines={4} style={{ minHeight: 96, textAlignVertical: "top" }} {...props} />;
});

const styles = StyleSheet.create({
  wrapper: { gap: 7, width: "100%" },
  label: { marginLeft: 2 },
  field: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  input: {
    flex: 1,
    minHeight: 46,
    fontFamily: "Inter_400Regular",
    fontSize: 14.5,
    paddingVertical: 0,
  },
});
