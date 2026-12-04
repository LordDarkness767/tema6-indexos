import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { View } from "react-native";

import { AppText, Button, Input } from "@/components/ui";
import { useAuth } from "@/features/auth/auth-provider";
import { AuthShell, FormError } from "@/features/auth/auth-shell";
import { useToast } from "@/components/ui/toast";
import { resetSchema, type ResetValues } from "@/lib/validation";
import { useTheme } from "@/theme";

export default function ResetPasswordScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const { updatePassword, session } = useAuth();
  const toast = useToast();
  const [error, setError] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetValues>({
    resolver: zodResolver(resetSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const onSubmit = async (values: ResetValues) => {
    setError(null);
    try {
      await updatePassword(values.password);
      toast.show("Contraseña actualizada. Ya puedes entrar.");
      router.replace("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo actualizar la contraseña.");
    }
  };

  if (!session) {
    return (
      <AuthShell
        title="Enlace no válido"
        subtitle="Abre el enlace de recuperación que te enviamos por correo."
      >
        <View style={{ gap: 16 }}>
          <AppText variant="small" color={theme.colors.textMuted}>
            Por seguridad, el enlace caduca y solo se puede usar una vez. Solicita uno nuevo si lo
            necesitas.
          </AppText>
          <Button label="Solicitar otro enlace" onPress={() => router.replace("/forgot-password")} fullWidth />
        </View>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Nueva contraseña"
      subtitle="Elige una contraseña segura para tu cuenta."
    >
      <View style={{ gap: 16 }}>
        <FormError message={error} />
        <Controller
          control={control}
          name="password"
          render={({ field: { value, onChange, onBlur } }) => (
            <Input
              label="Nueva contraseña"
              placeholder="Mínimo 8 caracteres"
              icon="lock"
              secure
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              autoComplete="new-password"
              error={errors.password?.message}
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
        <Button
          label="Guardar contraseña"
          onPress={handleSubmit(onSubmit)}
          loading={isSubmitting}
          fullWidth
          size="lg"
        />
      </View>
    </AuthShell>
  );
}
