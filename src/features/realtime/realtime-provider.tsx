import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";

import { queryKeys } from "@/lib/query-client";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { useAuth } from "@/features/auth/auth-provider";
import { useGenerateRecurring } from "@/hooks/use-finance";

const TABLES = [
  "accounts",
  "categories",
  "transactions",
  "budgets",
  "savings_goals",
  "savings_contributions",
  "recurring_transactions",
  "financial_reminders",
  "notification_preferences",
] as const;

export function RealtimeProvider({ children }: { children: React.ReactNode }) {
  const { session, user } = useAuth();
  const client = useQueryClient();
  const generate = useGenerateRecurring();
  const generatedFor = useRef<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!session?.access_token) return;
    supabase.realtime.setAuth(session.access_token);
  }, [session?.access_token]);

  useEffect(() => {
    if (!isSupabaseConfigured || !user) return;

    const invalidate = () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        [
          queryKeys.accounts,
          ["transactions"],
          ["budgets"],
          ["goals"],
          ["goal"],
          ["contributions"],
          ["recurring"],
          ["reminders"],
          ["dashboard"],
          ["stats"],
          ["notification-preferences"],
        ].forEach((key) => void client.invalidateQueries({ queryKey: key as readonly unknown[] }));
      }, 250);
    };

    const channel = supabase.channel(`finance-realtime-${user.id}`);
    TABLES.forEach((table) => {
      channel.on("postgres_changes", { event: "*", schema: "public", table }, invalidate);
    });
    channel.subscribe();

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      void supabase.removeChannel(channel);
    };
  }, [client, user]);

  useEffect(() => {
    if (!isSupabaseConfigured || !user || generatedFor.current === user.id) return;
    generatedFor.current = user.id;
    generate.mutate(undefined, {
      onError: (error) => {
        console.warn("No se pudieron generar los movimientos recurrentes:", error.message);
      },
    });
    // Solo una vez por usuario.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  return <>{children}</>;
}
