import React, { useEffect, useRef } from "react";

import { useAuth } from "@/features/auth/auth-provider";
import { registerPushDevice } from "@/features/notifications/notifications";

export function NotificationsProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const registeredFor = useRef<string | null>(null);

  useEffect(() => {
    if (!user || registeredFor.current === user.id) return;
    registeredFor.current = user.id;
    void registerPushDevice(user.id);
  }, [user]);

  return <>{children}</>;
}
