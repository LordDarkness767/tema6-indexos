import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";

import { AppText, Icon } from "@/components/ui";
import { useTheme } from "@/theme";
import { Logo } from "@/components/layout/logo";

const FEATURES = [
  { icon: "wallet", title: "Todo tu dinero, en un sitio", text: "Cuentas, efectivo, ahorro e inversión." },
  { icon: "chart-pie", title: "Entiende tus gastos", text: "Estadísticas claras y presupuestos reales." },
  { icon: "target", title: "Alcanza tus objetivos", text: "Ahorra con un plan y sigue el progreso." },
  { icon: "refresh-cw", title: "Sincronizado siempre", text: "Web y Android sobre la misma base de datos." },
];

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  const { theme } = useTheme();
  const { width } = useWindowDimensions();
  const wide = width >= 980;

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.background }]}>
      {wide ? (
        <LinearGradient
          colors={["#04100C", "#071B15", "#08251C"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.brandPanel}
        >
          <View style={[styles.glow, styles.glowOne]} />
          <View style={[styles.glow, styles.glowTwo]} />
          <View style={styles.brandContent}>
            <Logo size={46} showText />
            <View style={{ gap: 14, marginTop: 64 }}>
              <AppText
                style={{
                  color: "#F3FBF7",
                  fontFamily: "SpaceGrotesk_700Bold",
                  fontSize: 42,
                  lineHeight: 48,
                  letterSpacing: -1.5,
                  maxWidth: 460,
                }}
              >
                Tus finanzas,{"\n"}con claridad total.
              </AppText>
              <AppText style={{ color: "#A7C4B8", fontSize: 15, lineHeight: 23, maxWidth: 420 }}>
                Controla ingresos, gastos, presupuestos y objetivos desde el móvil o el navegador.
                Los mismos datos, en tiempo real.
              </AppText>
            </View>
            <View style={{ gap: 18, marginTop: 46 }}>
              {FEATURES.map((feature) => (
                <View key={feature.title} style={styles.feature}>
                  <View style={styles.featureIcon}>
                    <Icon name={feature.icon} size={19} color="#2DD4A7" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <AppText style={{ color: "#ECF8F2", fontFamily: "Inter_600SemiBold", fontSize: 14 }}>
                      {feature.title}
                    </AppText>
                    <AppText style={{ color: "#8FAEA2", fontSize: 12.5, lineHeight: 18 }}>
                      {feature.text}
                    </AppText>
                  </View>
                </View>
              ))}
            </View>
            <View style={styles.brandFooter}>
              <AppText style={{ color: "#6E8C80", fontSize: 11.5 }}>
                Finance Manager · Proyecto personal · Datos privados y cifrados
              </AppText>
            </View>
          </View>
        </LinearGradient>
      ) : null}

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.formSide}
      >
        <ScrollView
          contentContainerStyle={[
            styles.formScroll,
            { paddingHorizontal: wide ? 48 : 22, paddingVertical: wide ? 48 : 28 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.formWrap}>
            {!wide ? (
              <View style={{ marginBottom: 30 }}>
                <Logo size={42} showText />
              </View>
            ) : null}
            <View style={{ gap: 7, marginBottom: 26 }}>
              <AppText variant="h1">{title}</AppText>
              <AppText variant="body" color={theme.colors.textMuted}>
                {subtitle}
              </AppText>
            </View>
            {children}
            {footer ? <View style={{ marginTop: 22 }}>{footer}</View> : null}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

export function FormError({ message }: { message?: string | null }) {
  const { theme } = useTheme();
  if (!message) return null;
  return (
    <View
      style={[
        styles.error,
        { backgroundColor: theme.colors.expenseSoft, borderColor: "rgba(248,113,113,0.3)" },
      ]}
    >
      <Icon name="info" size={17} color={theme.colors.expense} />
      <AppText variant="small" color={theme.colors.expense} style={{ flex: 1 }}>
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, flexDirection: "row" },
  brandPanel: { flex: 1, overflow: "hidden" },
  brandContent: {
    flex: 1,
    paddingHorizontal: 54,
    paddingVertical: 48,
    justifyContent: "center",
  },
  glow: { position: "absolute", borderRadius: 999, opacity: 0.5 },
  glowOne: { width: 520, height: 520, backgroundColor: "#0F766E", top: -180, right: -160 },
  glowTwo: { width: 380, height: 380, backgroundColor: "#065F46", bottom: -140, left: -80, opacity: 0.35 },
  feature: { flexDirection: "row", alignItems: "center", gap: 13 },
  featureIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: "rgba(45,212,167,0.12)",
    borderWidth: 1,
    borderColor: "rgba(45,212,167,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  brandFooter: { marginTop: 52 },
  formSide: { flex: 1 },
  formScroll: { flexGrow: 1, justifyContent: "center" },
  formWrap: { width: "100%", maxWidth: 440, alignSelf: "center" },
  error: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
});
