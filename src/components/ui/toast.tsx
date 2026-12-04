import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Animated, Platform, StyleSheet, View } from "react-native";

import { useTheme } from "@/theme";
import { Icon } from "./icon";
import { AppText } from "./text";

type Tone = "success" | "error" | "info";
type ToastState = { message: string; tone: Tone } | null;

const ToastContext = createContext<{
  show: (message: string, tone?: Tone) => void;
} | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const { theme } = useTheme();
  const [toast, setToast] = useState<ToastState>(null);
  const opacity = useRef(new Animated.Value(0)).current;
  const translate = useRef(new Animated.Value(-12)).current;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hide = useCallback(() => {
    Animated.timing(opacity, {
      toValue: 0,
      duration: 180,
      useNativeDriver: Platform.OS !== "web",
    }).start(() => setToast(null));
  }, [opacity]);

  const show = useCallback(
    (message: string, tone: Tone = "success") => {
      if (timer.current) clearTimeout(timer.current);
      setToast({ message, tone });
      opacity.setValue(0);
      translate.setValue(-12);
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: Platform.OS !== "web",
        }),
        Animated.spring(translate, {
          toValue: 0,
          useNativeDriver: Platform.OS !== "web",
          friction: 8,
        }),
      ]).start();
      timer.current = setTimeout(hide, 3600);
    },
    [hide, opacity, translate],
  );

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const value = useMemo(() => ({ show }), [show]);
  const palette = toast
    ? toast.tone === "error"
      ? theme.colors.expense
      : toast.tone === "info"
        ? theme.colors.info
        : theme.colors.primary
    : theme.colors.primary;

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast ? (
        <View pointerEvents="none" style={styles.host}>
          <Animated.View
            style={[
              styles.toast,
              {
                backgroundColor: theme.colors.surfaceRaised,
                borderColor: theme.colors.borderStrong,
                opacity,
                transform: [{ translateY: translate }],
                ...theme.shadow.card,
              },
            ]}
          >
            <View style={[styles.icon, { backgroundColor: palette + "20" }]}>
              <Icon
                name={toast.tone === "error" ? "info" : toast.tone === "info" ? "info" : "check-circle"}
                size={17}
                color={palette}
              />
            </View>
            <AppText variant="small" style={{ flex: 1 }} numberOfLines={3}>
              {toast.message}
            </AppText>
          </Animated.View>
        </View>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast debe usarse dentro de ToastProvider");
  return ctx;
}

const styles = StyleSheet.create({
  host: {
    position: "absolute",
    top: 18,
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 9999,
    paddingHorizontal: 16,
  },
  toast: {
    maxWidth: 460,
    width: "100%",
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  icon: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
});
