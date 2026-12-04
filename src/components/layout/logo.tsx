import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { StyleSheet, View } from "react-native";

import { AppText } from "@/components/ui";
import { useTheme } from "@/theme";

export function Logo({ size = 42, showText = false }: { size?: number; showText?: boolean }) {
  const { theme } = useTheme();
  return (
    <View style={styles.row}>
      <LinearGradient
        colors={[theme.colors.primary, "#0EA5E9"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          width: size,
          height: size,
          borderRadius: size * 0.3,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <AppText
          style={{
            color: "#04120D",
            fontFamily: "SpaceGrotesk_700Bold",
            fontSize: size * 0.5,
            lineHeight: size * 0.62,
            letterSpacing: -1,
          }}
        >
          F
        </AppText>
        <View
          style={{
            position: "absolute",
            bottom: size * 0.18,
            width: size * 0.38,
            height: 3,
            borderRadius: 2,
            backgroundColor: "#04120D",
            opacity: 0.7,
          }}
        />
      </LinearGradient>
      {showText ? (
        <View>
          <AppText variant="h3" style={{ letterSpacing: -0.3 }}>
            Finance Manager
          </AppText>
          <AppText variant="caption" color={theme.colors.textMuted}>
            Finanzas personales
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
});
