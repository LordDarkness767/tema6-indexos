import { Platform } from "react-native";

export type ThemeMode = "system" | "light" | "dark";

const font = {
  regular: "Inter_400Regular",
  medium: "Inter_500Medium",
  semibold: "Inter_600SemiBold",
  bold: "Inter_700Bold",
  display: "SpaceGrotesk_700Bold",
  displayMedium: "SpaceGrotesk_600SemiBold",
  mono: Platform.select({ ios: "Menlo", android: "monospace", default: "monospace" })!,
};

const shared = {
  font,
  spacing: {
    xxs: 4,
    xs: 8,
    sm: 12,
    md: 16,
    lg: 20,
    xl: 24,
    xxl: 32,
    xxxl: 48,
  },
  radius: {
    sm: 10,
    md: 14,
    lg: 20,
    xl: 28,
    pill: 999,
  },
  layout: {
    sidebar: 252,
    maxWidth: 1320,
    mobileNav: 68,
  },
};

export const darkTheme = {
  ...shared,
  mode: "dark" as const,
  colors: {
    background: "#070B0E",
    backgroundAlt: "#0A1014",
    surface: "#0E1519",
    surfaceRaised: "#131D23",
    surfaceHover: "#17242B",
    border: "#1D2A31",
    borderStrong: "#2A3B44",
    text: "#EDF5F2",
    textSecondary: "#9DB0B4",
    textMuted: "#6C8086",
    primary: "#2DD4A7",
    primaryStrong: "#14B88A",
    primarySoft: "rgba(45,212,167,0.13)",
    onPrimary: "#04120D",
    income: "#34D399",
    incomeSoft: "rgba(52,211,153,0.13)",
    expense: "#F87171",
    expenseSoft: "rgba(248,113,113,0.13)",
    warning: "#FBBF24",
    warningSoft: "rgba(251,191,36,0.14)",
    info: "#60A5FA",
    infoSoft: "rgba(96,165,250,0.14)",
    violet: "#A78BFA",
    overlay: "rgba(2,6,8,0.72)",
    skeleton: "#162128",
  },
  shadow: {
    card: Platform.select({
      web: { boxShadow: "0 18px 50px rgba(0,0,0,0.28)" },
      default: {
        shadowColor: "#000",
        shadowOpacity: 0.28,
        shadowRadius: 22,
        shadowOffset: { width: 0, height: 12 },
        elevation: 8,
      },
    }) as object,
  },
};

export const lightTheme = {
  ...shared,
  mode: "light" as const,
  colors: {
    background: "#F2F6F4",
    backgroundAlt: "#EAF0ED",
    surface: "#FFFFFF",
    surfaceRaised: "#FFFFFF",
    surfaceHover: "#F4F9F7",
    border: "#E1EAE6",
    borderStrong: "#CBDAD4",
    text: "#081512",
    textSecondary: "#526661",
    textMuted: "#7C918B",
    primary: "#0E9F78",
    primaryStrong: "#0A7F60",
    primarySoft: "rgba(14,159,120,0.11)",
    onPrimary: "#FFFFFF",
    income: "#0E9F78",
    incomeSoft: "rgba(14,159,120,0.11)",
    expense: "#DC4C4C",
    expenseSoft: "rgba(220,76,76,0.10)",
    warning: "#B7791F",
    warningSoft: "rgba(183,121,31,0.12)",
    info: "#2563EB",
    infoSoft: "rgba(37,99,235,0.10)",
    violet: "#7C5CDB",
    overlay: "rgba(8,21,18,0.42)",
    skeleton: "#E8EFEC",
  },
  shadow: {
    card: Platform.select({
      web: { boxShadow: "0 16px 40px rgba(15,40,33,0.08)" },
      default: {
        shadowColor: "#0A241C",
        shadowOpacity: 0.09,
        shadowRadius: 18,
        shadowOffset: { width: 0, height: 8 },
        elevation: 4,
      },
    }) as object,
  },
};

export type Theme = typeof darkTheme | typeof lightTheme;
