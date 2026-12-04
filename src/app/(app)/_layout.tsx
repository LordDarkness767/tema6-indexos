import { Redirect, Slot } from "expo-router";
import React from "react";

import { AppShell } from "@/components/layout/app-shell";
import { LoadingScreen } from "@/components/layout/loading-screen";
import { useAuth } from "@/features/auth/auth-provider";
import { isSupabaseConfigured } from "@/lib/supabase";

export default function AppLayout() {
  const { session, loading } = useAuth();

  if (!isSupabaseConfigured) return <Redirect href="/setup" />;
  if (loading) return <LoadingScreen />;
  if (!session) return <Redirect href="/login" />;

  return (
    <AppShell>
      <Slot />
    </AppShell>
  );
}
