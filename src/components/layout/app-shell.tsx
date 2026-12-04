import { usePathname, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  AppText,
  Avatar,
  Badge,
  Button,
  Icon,
  Segmented,
  Sheet,
} from "@/components/ui";
import { Logo } from "@/components/layout/logo";
import { useAuth } from "@/features/auth/auth-provider";
import { useToast } from "@/components/ui/toast";
import { useTheme } from "@/theme";

type NavItem = { href: string; label: string; icon: string };

const GROUPS: Array<{ title: string; items: NavItem[] }> = [
  {
    title: "Principal",
    items: [
      { href: "/", label: "Inicio", icon: "layout-dashboard" },
      { href: "/transactions", label: "Movimientos", icon: "arrow-left-right" },
    ],
  },
  {
    title: "Gestión",
    items: [
      { href: "/accounts", label: "Cuentas", icon: "wallet-cards" },
      { href: "/budgets", label: "Presupuestos", icon: "chart-pie" },
      { href: "/goals", label: "Ahorros", icon: "target" },
      { href: "/recurring", label: "Recurrentes", icon: "repeat" },
      { href: "/categories", label: "Categorías", icon: "shopping-bag" },
    ],
  },
  {
    title: "Análisis",
    items: [
      { href: "/stats", label: "Estadísticas", icon: "trending-up" },
      { href: "/calendar", label: "Calendario", icon: "calendar-days" },
    ],
  },
];

const MOBILE_NAV: NavItem[] = [
  { href: "/", label: "Inicio", icon: "layout-dashboard" },
  { href: "/transactions", label: "Movimientos", icon: "arrow-left-right" },
  { href: "/accounts", label: "Cuentas", icon: "wallet-cards" },
  { href: "/stats", label: "Análisis", icon: "trending-up" },
  { href: "/more", label: "Más", icon: "menu" },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { theme, resolvedMode, setMode, mode } = useTheme();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isDesktop = width >= 980;
  const pathname = usePathname();
  const router = useRouter();
  const { profile, user, signOut } = useAuth();
  const toast = useToast();
  const [menuOpen, setMenuOpen] = useState(false);

  const current = [...GROUPS.flatMap((group) => group.items), ...MOBILE_NAV].find((item) =>
    isActive(pathname, item.href),
  );

  const handleSignOut = async () => {
    try {
      setMenuOpen(false);
      await signOut();
      router.replace("/login");
    } catch (error) {
      toast.show(error instanceof Error ? error.message : "No se pudo cerrar la sesión.", "error");
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.background }]}>
      {isDesktop ? (
        <View
          style={[
            styles.sidebar,
            {
              backgroundColor: theme.colors.backgroundAlt,
              borderRightColor: theme.colors.border,
            },
          ]}
        >
          <Pressable onPress={() => router.push("/")} style={{ paddingHorizontal: 20, paddingTop: 24 }}>
            <Logo size={40} showText />
          </Pressable>

          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={styles.sidebarScroll}
            showsVerticalScrollIndicator={false}
          >
            {GROUPS.map((group) => (
              <View key={group.title} style={{ gap: 3 }}>
                <AppText
                  variant="caption"
                  color={theme.colors.textMuted}
                  style={{ paddingHorizontal: 12, marginBottom: 4 }}
                >
                  {group.title}
                </AppText>
                {group.items.map((item) => {
                  const active = isActive(pathname, item.href);
                  return (
                    <Pressable
                      key={item.href}
                      onPress={() => router.push(item.href as never)}
                      style={[
                        styles.navItem,
                        active && { backgroundColor: theme.colors.primarySoft },
                        Platform.select({ web: { cursor: "pointer" } as object }),
                      ]}
                    >
                      {active ? (
                        <View style={[styles.activeBar, { backgroundColor: theme.colors.primary }]} />
                      ) : null}
                      <Icon
                        name={item.icon}
                        size={19}
                        color={active ? theme.colors.primary : theme.colors.textMuted}
                      />
                      <AppText
                        variant="smallStrong"
                        color={active ? theme.colors.primary : theme.colors.textSecondary}
                        style={{ flex: 1 }}
                      >
                        {item.label}
                      </AppText>
                    </Pressable>
                  );
                })}
              </View>
            ))}
          </ScrollView>

          <View style={{ padding: 14, gap: 10 }}>
            <View
              style={[
                styles.userCard,
                { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
              ]}
            >
              <Pressable
                onPress={() => setMenuOpen(true)}
                style={styles.userRow}
                accessibilityLabel="Abrir menú de usuario"
              >
                <Avatar name={profile?.full_name} email={user?.email} size={36} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <AppText variant="smallStrong" numberOfLines={1}>
                    {profile?.full_name || "Mi cuenta"}
                  </AppText>
                  <AppText variant="small" color={theme.colors.textMuted} numberOfLines={1}>
                    {user?.email}
                  </AppText>
                </View>
                <Icon name="chevron-right" size={16} color={theme.colors.textMuted} />
              </Pressable>
              <View style={[styles.userActions, { borderTopColor: theme.colors.border }]}>
                <Pressable
                  onPress={() => setMode(resolvedMode === "dark" ? "light" : "dark")}
                  style={styles.iconButton}
                  accessibilityLabel="Cambiar tema"
                >
                  <Icon
                    name={resolvedMode === "dark" ? "sun" : "moon"}
                    size={17}
                    color={theme.colors.textSecondary}
                  />
                </Pressable>
                <Pressable
                  onPress={() => router.push("/settings")}
                  style={styles.iconButton}
                  accessibilityLabel="Ajustes"
                >
                  <Icon name="settings" size={17} color={theme.colors.textSecondary} />
                </Pressable>
                <Pressable
                  onPress={handleSignOut}
                  style={styles.iconButton}
                  accessibilityLabel="Cerrar sesión"
                >
                  <Icon name="log-out" size={17} color={theme.colors.textMuted} />
                </Pressable>
              </View>
            </View>
            <AppText variant="caption" color={theme.colors.textMuted} style={{ paddingHorizontal: 4 }}>
              Finance Manager · v1.0
            </AppText>
          </View>
        </View>
      ) : null}

      <View style={{ flex: 1 }}>
        {!isDesktop ? (
          <View
            style={[
              styles.mobileHeader,
              {
                paddingTop: insets.top + 8,
                backgroundColor: theme.colors.background,
                borderBottomColor: theme.colors.border,
              },
            ]}
          >
            <Pressable onPress={() => router.push("/")} style={styles.mobileBrand}>
              <Logo size={34} />
              <AppText variant="h3" style={{ letterSpacing: -0.3 }}>
                {current?.label ?? "Finance Manager"}
              </AppText>
            </Pressable>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Pressable
                onPress={() => setMode(resolvedMode === "dark" ? "light" : "dark")}
                style={[
                  styles.mobileIcon,
                  { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
                ]}
                accessibilityLabel="Cambiar tema"
              >
                <Icon
                  name={resolvedMode === "dark" ? "sun" : "moon"}
                  size={18}
                  color={theme.colors.textSecondary}
                />
              </Pressable>
              <Pressable onPress={() => setMenuOpen(true)} accessibilityLabel="Menú de usuario">
                <Avatar name={profile?.full_name} email={user?.email} size={34} />
              </Pressable>
            </View>
          </View>
        ) : null}

        <View style={{ flex: 1, paddingBottom: isDesktop ? 0 : 62 + insets.bottom }}>{children}</View>

        {!isDesktop ? (
          <View
            style={[
              styles.bottomNav,
              {
                paddingBottom: insets.bottom + 6,
                backgroundColor: theme.colors.backgroundAlt,
                borderTopColor: theme.colors.border,
              },
            ]}
          >
            {MOBILE_NAV.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <Pressable
                  key={item.href}
                  onPress={() => router.push(item.href as never)}
                  style={styles.bottomItem}
                >
                  <View
                    style={[
                      styles.bottomIcon,
                      active && { backgroundColor: theme.colors.primarySoft },
                    ]}
                  >
                    <Icon
                      name={item.icon}
                      size={20}
                      color={active ? theme.colors.primary : theme.colors.textMuted}
                    />
                  </View>
                  <AppText
                    variant="small"
                    color={active ? theme.colors.primary : theme.colors.textMuted}
                    style={{ fontSize: 10.5, lineHeight: 14 }}
                  >
                    {item.label}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        ) : null}
      </View>

      <Sheet visible={menuOpen} onClose={() => setMenuOpen(false)} title="Mi cuenta" maxWidth={420}>
        <View style={{ alignItems: "center", gap: 10, paddingVertical: 4 }}>
          <Avatar name={profile?.full_name} email={user?.email} size={64} />
          <View style={{ alignItems: "center", gap: 2 }}>
            <AppText variant="h3">{profile?.full_name || "Mi cuenta"}</AppText>
            <AppText variant="small" color={theme.colors.textMuted}>
              {user?.email}
            </AppText>
          </View>
          <Badge label="Sesión sincronizada" tone="primary" dot />
        </View>

        <View style={{ gap: 8 }}>
          <AppText variant="caption" color={theme.colors.textMuted}>
            Apariencia
          </AppText>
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

        <View style={{ gap: 8 }}>
          <Button
            label="Ajustes y perfil"
            icon="settings"
            variant="secondary"
            fullWidth
            onPress={() => {
              setMenuOpen(false);
              router.push("/settings");
            }}
          />
          <Button
            label="Cerrar sesión"
            icon="log-out"
            variant="danger"
            fullWidth
            onPress={handleSignOut}
          />
        </View>
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, flexDirection: "row" },
  sidebar: { width: 252, borderRightWidth: 1 },
  sidebarScroll: { paddingHorizontal: 10, paddingTop: 30, paddingBottom: 20, gap: 24 },
  navItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    overflow: "hidden",
  },
  activeBar: {
    position: "absolute",
    left: 0,
    top: 8,
    bottom: 8,
    width: 3,
    borderRadius: 2,
  },
  userCard: { borderWidth: 1, borderRadius: 14, overflow: "hidden" },
  userRow: { flexDirection: "row", alignItems: "center", gap: 10, padding: 10 },
  userActions: {
    flexDirection: "row",
    borderTopWidth: 1,
    justifyContent: "space-around",
    paddingVertical: 2,
  },
  iconButton: { padding: 8, borderRadius: 8 },
  mobileHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  mobileBrand: { flexDirection: "row", alignItems: "center", gap: 10 },
  mobileIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  bottomNav: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    borderTopWidth: 1,
    flexDirection: "row",
    paddingTop: 6,
    paddingHorizontal: 6,
  },
  bottomItem: { flex: 1, alignItems: "center", gap: 2 },
  bottomIcon: {
    width: 38,
    height: 30,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
});
