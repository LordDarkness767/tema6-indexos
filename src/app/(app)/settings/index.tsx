import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { StyleSheet, Switch, View } from "react-native";

import {
  AppText,
  Avatar,
  Badge,
  Button,
  Card,
  Icon,
  Input,
  Page,
  SectionHeader,
  Segmented,
  useToast,
} from "@/components/ui";
import { useAuth } from "@/features/auth/auth-provider";
import { registerPushDevice } from "@/features/notifications/notifications";
import {
  useDevices,
  useNotificationPreferences,
  useUpdateNotificationPreferences,
} from "@/hooks/use-finance";
import { formatDateTime } from "@/lib/dates";
import { formatCurrency } from "@/lib/money";
import { profileSchema, type ProfileValues } from "@/lib/validation";
import { useTheme } from "@/theme";
import type { NotificationPreferences } from "@/types/database";

const DEFAULTS: NotificationPreferences = {
  user_id: "",
  push_enabled: true,
  budgets_enabled: true,
  budget_threshold: 80,
  recurring_enabled: true,
  reminders_enabled: true,
  goals_enabled: true,
  low_balance_enabled: false,
  low_balance_threshold: 0,
  quiet_hours_start: 22,
  quiet_hours_end: 8,
  created_at: "",
  updated_at: "",
};

export default function SettingsScreen() {
  const { theme, mode, setMode } = useTheme();
  const toast = useToast();
  const router = useRouter();
  const { profile, user, updateProfile, signOut } = useAuth();
  const { data: preferences, isLoading: loadingPreferences } = useNotificationPreferences();
  const { data: devices = [] } = useDevices();
  const updatePreferences = useUpdateNotificationPreferences();
  const [registering, setRegistering] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const prefs = preferences ?? DEFAULTS;
  const [budgetThreshold, setBudgetThreshold] = useState(String(prefs.budget_threshold));
  const [lowBalance, setLowBalance] = useState(
    prefs.low_balance_threshold ? String(prefs.low_balance_threshold).replace(".", ",") : "",
  );

  useEffect(() => {
    setBudgetThreshold(String(prefs.budget_threshold));
    setLowBalance(
      prefs.low_balance_threshold ? String(prefs.low_balance_threshold).replace(".", ",") : "",
    );
  }, [prefs.budget_threshold, prefs.low_balance_threshold]);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { fullName: profile?.full_name ?? "" },
  });

  useEffect(() => {
    reset({ fullName: profile?.full_name ?? "" });
  }, [profile?.full_name, reset]);

  const onSubmit = async (values: ProfileValues) => {
    try {
      await updateProfile(values);
      toast.show("Perfil actualizado.");
      reset({ fullName: values.fullName.trim() });
    } catch (error) {
      toast.show(error instanceof Error ? error.message : "No se pudo actualizar el perfil.", "error");
    }
  };

  const setPreference = async (patch: Partial<NotificationPreferences>) => {
    try {
      await updatePreferences.mutateAsync(patch);
    } catch (error) {
      toast.show(error instanceof Error ? error.message : "No se pudieron guardar los ajustes.", "error");
    }
  };

  const activatePush = async () => {
    if (!user) return;
    setRegistering(true);
    try {
      const token = await registerPushDevice(user.id);
      toast.show(
        token
          ? "Este dispositivo recibirá notificaciones push."
          : "No se pudo registrar el dispositivo. Revisa los permisos o la configuración de EAS.",
        token ? "success" : "info",
      );
    } finally {
      setRegistering(false);
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
    } catch (error) {
      toast.show(error instanceof Error ? error.message : "No se pudo cerrar la sesión.", "error");
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <Page title="Ajustes" subtitle="Perfil, apariencia, notificaciones y dispositivos.">
      <Card padding={20}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
          <Avatar name={profile?.full_name} email={user?.email} size={58} />
          <View style={{ flex: 1, minWidth: 180, gap: 2 }}>
            <AppText variant="h2">{profile?.full_name || "Mi cuenta"}</AppText>
            <AppText variant="small" color={theme.colors.textMuted}>
              {user?.email}
            </AppText>
          </View>
          <Badge label="Cuenta privada" tone="primary" dot />
        </View>
        <View style={{ marginTop: 18, gap: 12 }}>
          <Controller
            control={control}
            name="fullName"
            render={({ field: { value, onChange, onBlur } }) => (
              <Input
                label="Nombre completo"
                icon="user"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.fullName?.message}
              />
            )}
          />
          <Input label="Correo electrónico" value={user?.email ?? ""} editable={false} icon="mail" />
          <View style={{ flexDirection: "row", gap: 10 }}>
            <Button
              label="Guardar perfil"
              icon="check"
              onPress={handleSubmit(onSubmit)}
              loading={isSubmitting}
              disabled={!isDirty}
            />
            <Button
              label="Categorías"
              icon="shopping-bag"
              variant="secondary"
              onPress={() => router.push("/categories")}
            />
          </View>
        </View>
      </Card>

      <Card padding={18}>
        <SectionHeader title="Apariencia" subtitle="Elige cómo se ve la aplicación." />
        <View style={{ marginTop: 12 }}>
          <Segmented
            options={[
              { value: "system", label: "Sistema" },
              { value: "light", label: "Claro" },
              { value: "dark", label: "Oscuro" },
            ]}
            value={mode}
            onChange={setMode}
          />
        </View>
      </Card>

      <Card padding={18}>
        <SectionHeader
          title="Notificaciones"
          subtitle="Elige qué avisos quieres recibir en este dispositivo."
        />
        <View style={{ marginTop: 10 }}>
          <ToggleRow
            title="Notificaciones push"
            description="Activa o desactiva todos los avisos."
            value={prefs.push_enabled}
            onChange={(value) => setPreference({ push_enabled: value })}
          />
          <ToggleRow
            title="Presupuestos"
            description={`Avisar al superar el ${prefs.budget_threshold}% de un presupuesto.`}
            value={prefs.budgets_enabled}
            disabled={!prefs.push_enabled}
            onChange={(value) => setPreference({ budgets_enabled: value })}
          />
          <ToggleRow
            title="Movimientos recurrentes"
            description="Cuando se genere un movimiento automático."
            value={prefs.recurring_enabled}
            disabled={!prefs.push_enabled}
            onChange={(value) => setPreference({ recurring_enabled: value })}
          />
          <ToggleRow
            title="Recordatorios"
            description="Pagos y vencimientos que hayas programado."
            value={prefs.reminders_enabled}
            disabled={!prefs.push_enabled}
            onChange={(value) => setPreference({ reminders_enabled: value })}
          />
          <ToggleRow
            title="Objetivos de ahorro"
            description="Progreso y objetivos completados."
            value={prefs.goals_enabled}
            disabled={!prefs.push_enabled}
            onChange={(value) => setPreference({ goals_enabled: value })}
          />
          <ToggleRow
            title="Saldo bajo"
            description={
              prefs.low_balance_threshold > 0
                ? `Avisar si el saldo baja de ${formatCurrency(prefs.low_balance_threshold)}.`
                : "Avisar si el saldo de una cuenta baja de un umbral."
            }
            value={prefs.low_balance_enabled}
            disabled={!prefs.push_enabled}
            onChange={(value) => setPreference({ low_balance_enabled: value })}
          />
        </View>

        <View style={{ marginTop: 8, gap: 10 }}>
          <View style={{ flexDirection: "row", gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Input
                label="Umbral de presupuesto (%)"
                value={budgetThreshold}
                keyboardType="number-pad"
                onChangeText={setBudgetThreshold}
                onBlur={() => {
                  const value = Math.min(100, Math.max(1, Number(budgetThreshold.replace(/\D/g, "")) || 80));
                  setBudgetThreshold(String(value));
                  if (value !== prefs.budget_threshold) void setPreference({ budget_threshold: value });
                }}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Input
                label="Saldo mínimo (€)"
                value={lowBalance}
                placeholder="0,00"
                keyboardType="decimal-pad"
                onChangeText={setLowBalance}
                onBlur={() => {
                  const numeric = Number(lowBalance.replace(/[^\d,.-]/g, "").replace(",", "."));
                  const value = Number.isFinite(numeric) ? Math.max(0, numeric) : 0;
                  setLowBalance(value ? String(value).replace(".", ",") : "");
                  if (value !== prefs.low_balance_threshold) {
                    void setPreference({ low_balance_threshold: value });
                  }
                }}
              />
            </View>
          </View>
          <View style={{ flexDirection: "row", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            <AppText variant="small" color={theme.colors.textMuted} style={{ flex: 1 }}>
              Horas de silencio: {prefs.quiet_hours_start}:00 – {prefs.quiet_hours_end}:00
            </AppText>
            <Button
              label="Activar en este dispositivo"
              icon="bell"
              variant="secondary"
              size="sm"
              onPress={activatePush}
              loading={registering}
            />
          </View>
        </View>
        {loadingPreferences ? (
          <AppText variant="small" color={theme.colors.textMuted}>
            Cargando preferencias...
          </AppText>
        ) : null}
      </Card>

      <Card padding={18}>
        <SectionHeader title="Dispositivos" subtitle="Dispositivos vinculados a tu cuenta." />
        <View style={{ marginTop: 10, gap: 8 }}>
          {devices.length === 0 ? (
            <AppText variant="small" color={theme.colors.textMuted}>
              Todavía no hay dispositivos registrados. Activa las notificaciones en el móvil para
              vincularlo.
            </AppText>
          ) : (
            devices.map((device) => (
              <View
                key={device.id}
                style={[styles.deviceRow, { borderColor: theme.colors.border }]}
              >
                <View style={[styles.deviceIcon, { backgroundColor: theme.colors.primarySoft }]}>
                  <Icon
                    name={device.platform === "web" ? "monitor" : "smartphone"}
                    size={18}
                    color={theme.colors.primary}
                  />
                </View>
                <View style={{ flex: 1, gap: 1 }}>
                  <AppText variant="smallStrong">
                    {device.device_name || "Dispositivo"}
                  </AppText>
                  <AppText variant="small" color={theme.colors.textMuted}>
                    {device.platform} · {formatDateTime(device.last_seen_at)}
                  </AppText>
                </View>
                <Badge label="Activo" tone="income" dot />
              </View>
            ))
          )}
        </View>
      </Card>

      <Card padding={16} tone="danger">
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <View style={{ flex: 1, minWidth: 200, gap: 2 }}>
            <AppText variant="bodyStrong" color={theme.colors.expense}>
              Cerrar sesión
            </AppText>
            <AppText variant="small" color={theme.colors.textMuted}>
              Podrás volver a entrar con tu correo y contraseña.
            </AppText>
          </View>
          <Button
            label="Cerrar sesión"
            icon="log-out"
            variant="danger"
            onPress={handleSignOut}
            loading={signingOut}
          />
        </View>
      </Card>

      <AppText variant="small" color={theme.colors.textMuted} align="center">
        Finance Manager v1.0 · Hecho para gestionar tu dinero con claridad.
      </AppText>
    </Page>
  );
}

function ToggleRow({
  title,
  description,
  value,
  onChange,
  disabled,
}: {
  title: string;
  description: string;
  value: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
}) {
  const { theme } = useTheme();
  return (
    <View
      style={[
        styles.toggleRow,
        { borderBottomColor: theme.colors.border, opacity: disabled ? 0.55 : 1 },
      ]}
    >
      <View style={{ flex: 1, gap: 1 }}>
        <AppText variant="smallStrong">{title}</AppText>
        <AppText variant="small" color={theme.colors.textMuted}>
          {description}
        </AppText>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        disabled={disabled}
        trackColor={{ false: theme.colors.skeleton, true: theme.colors.primary }}
        thumbColor="#FFFFFF"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 11,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  deviceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderRadius: 12,
    padding: 11,
  },
  deviceIcon: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
});
