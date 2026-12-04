import React from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";

import { AppText, Badge, Icon } from "@/components/ui";
import { formatDate } from "@/lib/dates";
import { clampText, TRANSACTION_TYPE_LABEL } from "@/lib/format";
import { formatCurrency } from "@/lib/money";
import { useTheme } from "@/theme";
import type { TransactionWithRelations } from "@/types/database";

export function TransactionRow({
  tx,
  onPress,
  showDate = true,
}: {
  tx: TransactionWithRelations;
  onPress?: () => void;
  showDate?: boolean;
}) {
  const { theme } = useTheme();
  const isIncome = tx.type === "income";
  const isTransfer = tx.type === "transfer";
  const amountColor = isIncome ? theme.colors.income : isTransfer ? theme.colors.textSecondary : theme.colors.expense;
  const icon = isTransfer ? "arrow-left-right" : (tx.category?.icon ?? (isIncome ? "arrow-down-right" : "arrow-up-right"));
  const color = isTransfer ? theme.colors.info : (tx.category?.color ?? theme.colors.primary);
  const sign = isIncome ? "+" : isTransfer ? "" : "−";

  const subtitle = isTransfer
    ? `${tx.account?.name ?? "Cuenta"} → ${tx.transfer_account?.name ?? "Cuenta"}`
    : [tx.category?.name, tx.account?.name].filter(Boolean).join(" · ");

  const content = (
    <View style={styles.row}>
      <View style={[styles.icon, { backgroundColor: color + "1F" }]}>
        <Icon name={icon} size={19} color={color} />
      </View>
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <AppText variant="bodyStrong" numberOfLines={1} style={{ flexShrink: 1 }}>
            {clampText(tx.concept, 48)}
          </AppText>
          {tx.status === "pending" ? <Badge label="Pendiente" tone="warning" /> : null}
        </View>
        <AppText variant="small" color={theme.colors.textMuted} numberOfLines={1}>
          {subtitle || TRANSACTION_TYPE_LABEL[tx.type]}
          {showDate ? ` · ${formatDate(tx.occurred_on)}` : ""}
        </AppText>
      </View>
      <View style={{ alignItems: "flex-end", gap: 2 }}>
        <AppText variant="amount" color={amountColor} style={{ fontSize: 15.5 }}>
          {sign}
          {formatCurrency(tx.amount)}
        </AppText>
        <AppText variant="small" color={theme.colors.textMuted} style={{ fontSize: 11 }}>
          {isTransfer ? "Transferencia" : isIncome ? "Ingreso" : "Gasto"}
        </AppText>
      </View>
    </View>
  );

  if (!onPress) return content;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        { opacity: pressed ? 0.75 : 1 },
        Platform.select({ web: { cursor: "pointer" } as object }),
      ]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10 },
  icon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
});
