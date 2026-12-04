import { useRouter } from "expo-router";
import React from "react";
import { Platform, StyleSheet, View } from "react-native";

import { AppText, Button, Icon } from "@/components/ui";
import { AuthShell } from "@/features/auth/auth-shell";
import { useTheme } from "@/theme";

export default function SetupScreen() {
  const { theme } = useTheme();
  const router = useRouter();

  const steps = [
    {
      title: "Crea el proyecto",
      text: "Entra en supabase.com, crea un proyecto gratuito y espera a que termine de aprovisionarse.",
    },
    {
      title: "Copia las claves",
      text: "En Project Settings → API copia la URL del proyecto y la clave anon pública.",
    },
    {
      title: "Crea el archivo .env",
      text: "En la raíz del proyecto copia .env.example como .env y pega los dos valores.",
    },
    {
      title: "Aplica la base de datos",
      text: "Ejecuta supabase/migrations/202612040001_init.sql en el SQL Editor de Supabase.",
    },
    {
      title: "Reinicia Expo",
      text: "Detén el servidor y vuelve a ejecutar npm run web o npm run android.",
    },
  ];

  return (
    <AuthShell
      title="Configura tu backend"
      subtitle="La app ya está construida. Solo falta conectar tu proyecto de Supabase para activar el registro y la persistencia real."
    >
      <View style={{ gap: 16 }}>
        <View
          style={[
            styles.notice,
            { backgroundColor: theme.colors.warningSoft, borderColor: "rgba(251,191,36,0.3)" },
          ]}
        >
          <Icon name="info" size={18} color={theme.colors.warning} />
          <AppText variant="small" color={theme.colors.warning} style={{ flex: 1 }}>
            No se ha detectado EXPO_PUBLIC_SUPABASE_URL o EXPO_PUBLIC_SUPABASE_ANON_KEY.
          </AppText>
        </View>

        <View style={{ gap: 12 }}>
          {steps.map((step, index) => (
            <View key={step.title} style={styles.step}>
              <View style={[styles.number, { backgroundColor: theme.colors.primarySoft }]}>
                <AppText variant="smallStrong" color={theme.colors.primary}>
                  {index + 1}
                </AppText>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <AppText variant="bodyStrong">{step.title}</AppText>
                <AppText variant="small" color={theme.colors.textMuted}>
                  {step.text}
                </AppText>
              </View>
            </View>
          ))}
        </View>

        <View
          style={[
            styles.code,
            { backgroundColor: theme.colors.surfaceRaised, borderColor: theme.colors.border },
          ]}
        >
          <AppText variant="mono" color={theme.colors.textMuted}>
            EXPO_PUBLIC_SUPABASE_URL=https://...{"\n"}
            EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJ...
          </AppText>
        </View>

        <Button
          label="Abrir Supabase"
          iconRight="arrow-up-right"
          onPress={() => {
            if (Platform.OS === "web" && typeof window !== "undefined") {
              window.open("https://supabase.com/dashboard", "_blank");
            }
          }}
          fullWidth
        />
        <Button
          label="Ya lo he configurado"
          variant="secondary"
          icon="refresh-cw"
          onPress={() => {
            if (Platform.OS === "web" && typeof window !== "undefined") window.location.reload();
            else router.replace("/");
          }}
          fullWidth
        />
        <AppText variant="small" color={theme.colors.textMuted} align="center">
          Toda la guía está en docs/SUPABASE.md.
        </AppText>
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  notice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  step: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  number: {
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  code: { borderWidth: 1, borderRadius: 12, padding: 14 },
});
