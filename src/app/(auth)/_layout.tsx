import { Redirect, Stack, usePathname } from "expo-router";
import React from "react";

import { LoadingScreen } from "@/components/layout/loading-screen";
import { useAuth } from "@/features/auth/auth-provider";
import { isSupabaseConfigured } from "@/lib/supabase";

export default function AuthLayout() {
  const { session, loading, recoveryMode } = useAuth();
  const pathname = usePathname();

  if (!isSupabaseConfigured) return <Redirect href="/setup" />;
  if (loading) return <LoadingScreen label="Comprobando tu sesión..." />;
  if (session && !recoveryMode && !pathname.includes("reset-password")) {
    return <Redirect href="/" />;
  }

  return <Stack screenOptions={{ headerShown: false, animation: "fade" }} />;
}
