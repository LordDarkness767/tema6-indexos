import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useRouter } from "expo-router";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Pressable, StyleSheet, View } from "react-native";

import { AppText, Button, Icon, Input } from "@/components/ui";
import { useAuth } from "@/features/auth/auth-provider";
import { AuthShell, FormError } from "@/features/auth/auth-shell";
import { registerSchema, type RegisterValues } from "@/lib/validation";
import { useTheme } from "@/theme";

export default function RegisterScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const { signUp, resendConfirmation } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [accepted, setAccepted] = useState(false);
  const [acceptedError, setAcceptedError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [resent, setResent] = useState(false);

  const {
    control,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: "", email: "", password: "", confirmPassword: "" },
  });

  const onSubmit = async (values: RegisterValues) => {
    setError(null);
    setAcceptedError(null);
    if (!accepted) {
      setAcceptedError("Acepta las condiciones para continuar.");
      return;
    }
    try {
      const result = await signUp(values);
      if (result.needsConfirmation) {
        setSentTo(values.email);
      } else {
        router.replace("/");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo crear la cuenta.");
    }
  };

  if (sentTo) {
    return (
      <AuthShell
        title="Revisa tu correo"
        subtitle="Hemos enviado un enlace de confirmación a tu dirección."
      >
        <View style={{ gap: 18 }}>
          <View
            style={[
              styles.successIcon,
              { backgroundColor: theme.colors.primarySoft, borderColor: "rgba(45,212,167,0.3)" },
            ]}
          >
            <Icon name="mail" size={30} color={theme.colors.primary} />
          </View>
          <View style={{ gap: 6 }}>
            <AppText variant="bodyStrong" align="center">
              {sentTo}
            </AppText>
            <AppText variant="small" color={theme.colors.textMuted} align="center">
              Abre el enlace del correo para activar tu cuenta. Si no lo ves, revisa la carpeta de
              spam.
            </AppText>
          </View>
          <Button
            label={resent ? "Correo reenviado" : "Reenviar correo"}
            variant="secondary"
            icon="refresh-cw"
            onPress={async () => {
              try {
                await resendConfirmation(sentTo);
                setResent(true);
              } catch (err) {
                setError(err instanceof Error ? err.message : "No se pudo reenviar.");
              }
            }}
            fullWidth
          />
          <FormError message={error} />
          <Link href="/login" asChild>
            <Pressable>
              <AppText variant="smallStrong" color={theme.colors.primary} align="center">
                Volver al inicio de sesión
              </AppText>
            </Pressable>
          </Link>
        </View>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Crea tu cuenta"
      subtitle="Empieza a controlar tu dinero en menos de un minuto."
      footer={
        <View style={styles.footerRow}>
          <AppText variant="small" color={theme.colors.textMuted}>
            ¿Ya tienes cuenta?
          </AppText>
          <Link href="/login" asChild>
            <Pressable>
              <AppText variant="smallStrong" color={theme.colors.primary}>
                Iniciar sesión
              </AppText>
            </Pressable>
          </Link>
        </View>
      }
    >
      <View style={{ gap: 15 }}>
        <FormError message={error} />
        <Controller
          control={control}
          name="fullName"
          render={({ field: { value, onChange, onBlur } }) => (
            <Input
              label="Nombre completo"
              placeholder="Tu nombre"
              icon="user"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              autoComplete="name"
              error={errors.fullName?.message}
            />
          )}
        />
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
              placeholder="Mínimo 8 caracteres"
              icon="lock"
              secure
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              autoComplete="new-password"
              error={errors.password?.message}
              hint="Usa al menos 8 caracteres, una letra y un número."
            />
          )}
        />
        <Controller
          control={control}
          name="confirmPassword"
          render={({ field: { value, onChange, onBlur } }) => (
            <Input
              label="Repite la contraseña"
              placeholder="Vuelve a escribirla"
              icon="lock"
              secure
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              autoComplete="new-password"
              error={errors.confirmPassword?.message}
            />
          )}
        />
        <Pressable
          onPress={() => {
            setAccepted((current) => !current);
            setAcceptedError(null);
          }}
          style={styles.checkRow}
        >
          <View
            style={[
              styles.checkbox,
              {
                borderColor: accepted ? theme.colors.primary : theme.colors.borderStrong,
                backgroundColor: accepted ? theme.colors.primary : "transparent",
              },
            ]}
          >
            {accepted ? <Icon name="check" size={13} color={theme.colors.onPrimary} /> : null}
          </View>
          <AppText variant="small" color={theme.colors.textMuted} style={{ flex: 1 }}>
            Acepto el uso de mis datos para gestionar mi cuenta financiera personal.
          </AppText>
        </Pressable>
        {acceptedError ? (
          <AppText variant="small" color={theme.colors.expense}>
            {acceptedError}
          </AppText>
        ) : null}
        <Button
          label="Crear cuenta"
          iconRight="arrow-right"
          onPress={handleSubmit(onSubmit)}
          loading={isSubmitting}
          fullWidth
          size="lg"
        />
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  footerRow: { flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 6, flexWrap: "wrap" },
  checkRow: { flexDirection: "row", alignItems: "flex-start", gap: 10, paddingTop: 2 },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  successIcon: {
    width: 72,
    height: 72,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
  },
});
