import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";

import { AppText, Button, Icon } from "@/components/ui";
import { AuthShell, FormError } from "@/features/auth/auth-shell";
import { useAuth } from "@/features/auth/auth-provider";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { useTheme } from "@/theme";

export default function AuthCallbackScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ code?: string; next?: string; error_description?: string }>();
  const { session, loading } = useAuth();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;

    const finish = () => {
      if (!active) return;
      const next = typeof params.next === "string" && params.next.startsWith("/") ? params.next : "/";
      router.replace(next);
    };

    if (params.error_description) {
      setError(String(params.error_description));
      return;
    }

    // En web, supabase-js procesa el código PKCE al inicializar (detectSessionInUrl).
    // Esperamos a que termine para no canjearlo dos veces.
    if (loading) return;

    if (session) {
      finish();
      return;
    }

    const code = typeof params.code === "string" ? params.code : null;
    if (!code) {
      setError("El enlace no contiene un código válido o ha caducado.");
      return;
    }

    supabase.auth
      .exchangeCodeForSession(code)
      .then(({ error: exchangeError }) => {
        if (!active) return;
        if (exchangeError) {
          setError(exchangeError.message);
          return;
        }
        finish();
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : "No se pudo completar el acceso.");
      });

    return () => {
      active = false;
    };
  }, [params.code, params.error_description, params.next, router, session, loading]);

  return (
    <AuthShell
      title={error ? "No se pudo completar" : "Un momento..."}
      subtitle={
        error
          ? "El enlace puede haber caducado o ya haberse utilizado."
          : "Estamos verificando tu enlace de acceso."
      }
    >
      {error ? (
        <View style={{ gap: 16 }}>
          <FormError message={error} />
          <Button label="Ir al inicio de sesión" onPress={() => router.replace("/login")} fullWidth />
        </View>
      ) : (
        <View style={{ alignItems: "center", gap: 14, paddingVertical: 24 }}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Icon name="lock" size={16} color={theme.colors.textMuted} />
            <AppText variant="small" color={theme.colors.textMuted}>
              Conexión segura
            </AppText>
          </View>
        </View>
      )}
    </AuthShell>
  );
}
