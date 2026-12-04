import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useRouter } from "expo-router";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Pressable, View } from "react-native";

import { AppText, Button, Icon, Input } from "@/components/ui";
import { useAuth } from "@/features/auth/auth-provider";
import { AuthShell, FormError } from "@/features/auth/auth-shell";
import { forgotSchema, type ForgotValues } from "@/lib/validation";
import { useTheme } from "@/theme";

export default function ForgotPasswordScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const { sendPasswordReset } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const {
    control,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<ForgotValues>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (values: ForgotValues) => {
    setError(null);
    try {
      await sendPasswordReset(values.email);
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo enviar el correo.");
    }
  };

  return (
    <AuthShell
      title="Recupera tu contraseña"
      subtitle="Te enviaremos un enlace para crear una nueva."
      footer={
        <Link href="/login" asChild>
          <Pressable>
            <AppText variant="smallStrong" color={theme.colors.primary} align="center">
              Volver al inicio de sesión
            </AppText>
          </Pressable>
        </Link>
      }
    >
      {sent ? (
        <View style={{ gap: 18 }}>
          <View
            style={{
              width: 72,
              height: 72,
              borderRadius: 22,
              backgroundColor: theme.colors.primarySoft,
              borderWidth: 1,
              borderColor: "rgba(45,212,167,0.3)",
              alignItems: "center",
              justifyContent: "center",
              alignSelf: "center",
            }}
          >
            <Icon name="mail" size={30} color={theme.colors.primary} />
          </View>
          <View style={{ gap: 6 }}>
            <AppText variant="bodyStrong" align="center">
              Correo enviado
            </AppText>
            <AppText variant="small" color={theme.colors.textMuted} align="center">
              Si existe una cuenta con {getValues("email")}, recibirás un enlace para restablecer la
              contraseña.
            </AppText>
          </View>
          <Button label="Volver al inicio" onPress={() => router.replace("/login")} fullWidth />
        </View>
      ) : (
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
          <Button
            label="Enviar enlace"
            iconRight="arrow-right"
            onPress={handleSubmit(onSubmit)}
            loading={isSubmitting}
            fullWidth
            size="lg"
          />
        </View>
      )}
    </AuthShell>
  );
}
