import { useRouter } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { AppText, Avatar, Badge, Button, Card, Icon, Page, SectionHeader, useToast } from "@/components/ui";
import { useAuth } from "@/features/auth/auth-provider";
import { useTheme } from "@/theme";

type MenuItem = { href: string; label: string; description: string; icon: string; color: string };

const GROUPS: Array<{ title: string; items: MenuItem[] }> = [
  {
    title: "Gestión",
    items: [
      {
        href: "/budgets",
        label: "Presupuestos",
        description: "Límites mensuales por categoría",
        icon: "chart-pie",
        color: "#FBBF24",
      },
      {
        href: "/goals",
        label: "Objetivos de ahorro",
        description: "Aportaciones y progreso",
        icon: "target",
        color: "#2DD4A7",
      },
      {
        href: "/recurring",
        label: "Movimientos recurrentes",
        description: "Nóminas, alquileres y suscripciones",
        icon: "repeat",
        color: "#60A5FA",
      },
      {
        href: "/categories",
        label: "Categorías",
        description: "Personaliza tus categorías",
        icon: "shopping-bag",
        color: "#A78BFA",
      },
    ],
  },
  {
    title: "Análisis",
    items: [
      {
        href: "/stats",
        label: "Estadísticas",
        description: "Evolución, medias y comparativas",
        icon: "trending-up",
        color: "#34D399",
      },
      {
        href: "/calendar",
        label: "Calendario financiero",
        description: "Recordatorios y previsiones",
        icon: "calendar-days",
        color: "#F472B6",
      },
      {
        href: "/accounts",
        label: "Cuentas",
        description: "Saldos e historial",
        icon: "wallet-cards",
        color: "#38BDF8",
      },
    ],
  },
  {
    title: "Cuenta",
    items: [
      {
        href: "/settings",
        label: "Ajustes y perfil",
        description: "Datos personales, tema y notificaciones",
        icon: "settings",
        color: "#94A3B8",
      },
    ],
  },
];

export default function MoreScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const toast = useToast();
  const { profile, user, signOut } = useAuth();

  const handleSignOut = async () => {
    try {
      await signOut();
      router.replace("/login");
    } catch (error) {
      toast.show(error instanceof Error ? error.message : "No se pudo cerrar la sesión.", "error");
    }
  };

  return (
    <Page title="Más" subtitle="Todos los módulos y la configuración de tu cuenta.">
      <Card padding={20} tone="primary">
        <View style={{ flexDirection: "row", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
          <Avatar name={profile?.full_name} email={user?.email} size={58} />
          <View style={{ flex: 1, minWidth: 180, gap: 3 }}>
            <AppText variant="h2">{profile?.full_name || "Mi cuenta"}</AppText>
            <AppText variant="small" color={theme.colors.textMuted}>
              {user?.email}
            </AppText>
            <Badge label="Sesión sincronizada" tone="primary" dot />
          </View>
          <Button label="Ajustes" icon="settings" variant="secondary" onPress={() => router.push("/settings")} />
        </View>
      </Card>

      {GROUPS.map((group) => (
        <View key={group.title} style={{ gap: 10 }}>
          <SectionHeader title={group.title} />
          <Card padding={8}>
            {group.items.map((item, index) => (
              <Pressable
                key={item.href}
                onPress={() => router.push(item.href as never)}
                style={({ pressed }) => [
                  styles.row,
                  index > 0 && { borderTopWidth: 1, borderTopColor: theme.colors.border },
                  pressed && { opacity: 0.75 },
                ]}
              >
                <View style={[styles.icon, { backgroundColor: item.color + "1F" }]}>
                  <Icon name={item.icon} size={19} color={item.color} />
                </View>
                <View style={{ flex: 1, gap: 1 }}>
                  <AppText variant="bodyStrong">{item.label}</AppText>
                  <AppText variant="small" color={theme.colors.textMuted}>
                    {item.description}
                  </AppText>
                </View>
                <Icon name="chevron-right" size={18} color={theme.colors.textMuted} />
              </Pressable>
            ))}
          </Card>
        </View>
      ))}

      <Card padding={16}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <View style={{ flex: 1, minWidth: 200, gap: 2 }}>
            <AppText variant="bodyStrong">Finance Manager</AppText>
            <AppText variant="small" color={theme.colors.textMuted}>
              v1.0 · Datos privados · EUR
            </AppText>
          </View>
          <Button label="Cerrar sesión" icon="log-out" variant="danger" onPress={handleSignOut} />
        </View>
      </Card>
    </Page>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 12, padding: 12 },
  icon: { width: 40, height: 40, borderRadius: 11, alignItems: "center", justifyContent: "center" },
});
