import React from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";

import { useTheme } from "@/theme";
import { Icon } from "./icon";
import { AppText } from "./text";

export function Sheet({
  visible,
  onClose,
  title,
  subtitle,
  children,
  footer,
  maxWidth = 560,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: number;
}) {
  const { theme } = useTheme();
  const { width, height } = useWindowDimensions();
  const isMobile = width < 720;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.root}
      >
        <Pressable
          style={[StyleSheet.absoluteFill, { backgroundColor: theme.colors.overlay }]}
          onPress={onClose}
          accessibilityLabel="Cerrar"
        />
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              maxWidth,
              maxHeight: height * (isMobile ? 0.92 : 0.86),
              width: isMobile ? width : maxWidth,
              borderTopLeftRadius: isMobile ? 24 : 20,
              borderTopRightRadius: isMobile ? 24 : 20,
              borderBottomLeftRadius: isMobile ? 0 : 20,
              borderBottomRightRadius: isMobile ? 0 : 20,
              ...(isMobile
                ? { marginTop: "auto" }
                : { marginVertical: "auto" }),
            },
          ]}
        >
          {isMobile ? (
            <View style={[styles.handle, { backgroundColor: theme.colors.borderStrong }]} />
          ) : null}
          <View style={styles.header}>
            <View style={{ flex: 1, gap: 3 }}>
              <AppText variant="h2">{title}</AppText>
              {subtitle ? (
                <AppText variant="small" color={theme.colors.textMuted}>
                  {subtitle}
                </AppText>
              ) : null}
            </View>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Cerrar"
              style={[
                styles.close,
                { backgroundColor: theme.colors.surfaceRaised, borderColor: theme.colors.border },
              ]}
            >
              <Icon name="x" size={18} color={theme.colors.textSecondary} />
            </Pressable>
          </View>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.content}
          >
            {children}
          </ScrollView>
          {footer ? (
            <View style={[styles.footer, { borderTopColor: theme.colors.border }]}>{footer}</View>
          ) : null}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: "center", alignItems: "center" },
  sheet: {
    borderWidth: 1,
    overflow: "hidden",
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginTop: 9,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 12,
  },
  close: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  content: { paddingHorizontal: 22, paddingBottom: 18, gap: 16 },
  footer: {
    padding: 18,
    borderTopWidth: 1,
    flexDirection: "row",
    gap: 10,
    justifyContent: "flex-end",
  },
});
