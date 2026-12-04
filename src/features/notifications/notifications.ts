import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

import { isSupabaseConfigured, supabase } from "@/lib/supabase";

const REMINDER_KEY = "finance-manager:reminder-notification:";

if (Platform.OS !== "web") {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

function projectId(): string | undefined {
  return (
    (Constants.expoConfig?.extra?.eas?.projectId as string | undefined) ??
    Constants.easConfig?.projectId ??
    undefined
  );
}

export async function ensureNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === "web") return false;
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("reminders", {
      name: "Recordatorios financieros",
      importance: Notifications.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 220, 120, 220],
      lightColor: "#2DD4A7",
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

export async function registerPushDevice(userId: string): Promise<string | null> {
  if (Platform.OS === "web" || !isSupabaseConfigured) return null;
  try {
    const granted = await ensureNotificationPermissions();
    if (!granted || !Device.isDevice) return null;
    const id = projectId();
    if (!id) {
      console.info(
        "Expo Push: falta el projectId de EAS. Añade extra.eas.projectId en app.json para registrar el dispositivo.",
      );
      return null;
    }
    const token = (await Notifications.getExpoPushTokenAsync({ projectId: id })).data;
    const platform = Platform.OS === "ios" ? "ios" : "android";
    const { error } = await supabase.from("devices").upsert(
      {
        user_id: userId,
        expo_push_token: token,
        platform,
        device_name: Device.deviceName ?? Device.modelName ?? platform,
        last_seen_at: new Date().toISOString(),
      },
      { onConflict: "user_id,expo_push_token" },
    );
    if (error) console.warn("No se pudo guardar el dispositivo para notificaciones:", error.message);
    return token;
  } catch (error) {
    console.warn(
      "No se pudo registrar el dispositivo para notificaciones push:",
      error instanceof Error ? error.message : error,
    );
    return null;
  }
}

export async function scheduleReminderNotification(
  reminderId: string,
  title: string,
  body: string,
  remindAt: string,
): Promise<void> {
  if (Platform.OS === "web") return;
  try {
    const date = new Date(remindAt);
    if (Number.isNaN(date.getTime()) || date.getTime() <= Date.now()) return;
    const granted = await ensureNotificationPermissions();
    if (!granted) return;
    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data: { reminderId },
        sound: false,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date,
        channelId: "reminders",
      },
    });
    await AsyncStorage.setItem(`${REMINDER_KEY}${reminderId}`, notificationId);
  } catch (error) {
    console.warn(
      "No se pudo programar el recordatorio:",
      error instanceof Error ? error.message : error,
    );
  }
}

export async function cancelReminderNotification(reminderId: string): Promise<void> {
  if (Platform.OS === "web") return;
  try {
    const key = `${REMINDER_KEY}${reminderId}`;
    const notificationId = await AsyncStorage.getItem(key);
    if (notificationId) {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
      await AsyncStorage.removeItem(key);
    }
  } catch (error) {
    console.warn(
      "No se pudo cancelar el recordatorio:",
      error instanceof Error ? error.message : error,
    );
  }
}
