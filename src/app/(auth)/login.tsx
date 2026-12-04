import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useRouter } from "expo-router";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Pressable, StyleSheet, View } from "react-native";

import { AppText, Button, Icon, Input } from "@/components/ui";
import { useAuth } from "@/features/auth/auth-provider";
import { AuthShell, FormError } from "@/features/auth/auth-shell";
import { loginSchema, type LoginValues } from "@/lib/validation";
import { useTheme } from "@/theme";

export default function LoginScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const { signIn } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginValues) => {
    setError(null);
    try {
      await signIn(values.email, values.password);
      router.replace("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo iniciar sesión.");
    }
  };

  return (
    <AuthShell
      title="Bienvenido de nuevo"
      subtitle="Entra para ver tu situación financiera al día."
      footer={
        <View style={styles.footerRow}>
          <AppText variant="small" color={theme.colors.textMuted}>
            ¿Todavía no tienes cuenta?
          </AppText>
          <Link href="/register" asChild>
            <Pressable>
              <AppText variant="smallStrong" color={theme.colors.primary}>
                Crear una cuenta
              </AppText>
            </Pressable>
          </Link>
        </View>
      }
    >
      <View style={{ gap: 16 }}>
        <FormError message={error} />
        <Controller
          control={control}
          name="email"
          render={({ field: { value, onChange, onBlur } }) => (
            <Input
              label="Correo electrónico"
              placeholder="tu@correo.com"
              icon="mail"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
              error={errors.email?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field: { value, onChange, onBlur } }) => (
            <Input
              label="Contraseña"
              placeholder="Tu contraseña"
              icon="lock"
              secure
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              autoComplete="password"
              error={errors.password?.message}
              onSubmitEditing={() => void handleSubmit(onSubmit)()}
            />
          )}
        />
        <View style={{ alignItems: "flex-end" }}>
          <Link href="/forgot-password" asChild>
            <Pressable>
              <AppText variant="smallStrong" color={theme.colors.primary}>
                He olvidado mi contraseña
              </AppText>
            </Pressable>
          </Link>
        </View>
        <Button
          label="Iniciar sesión"
          iconRight="arrow-right"
          onPress={handleSubmit(onSubmit)}
          loading={isSubmitting}
          fullWidth
          size="lg"
        />
        <View
          style={[
            styles.note,
            { backgroundColor: theme.colors.surfaceRaised, borderColor: theme.colors.border },
          ]}
        >
          <Icon name="lock" size={16} color={theme.colors.primary} />
          <AppText variant="small" color={theme.colors.textMuted} style={{ flex: 1 }}>
            Tus datos son privados. Cada cuenta solo puede ver sus propias cuentas y movimientos.
          </AppText>
        </View>
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  footerRow: { flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 6, flexWrap: "wrap" },
  note: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
});
