import React from "react";
import { StyleSheet, View } from "react-native";

import { AppText, Card, Icon } from "@/components/ui";
import { ACCOUNT_TYPE_LABEL } from "@/lib/format";
import { formatCurrency } from "@/lib/money";
import { useTheme } from "@/theme";
import type { AccountBalance } from "@/types/database";

export function AccountCard({ account, onPress }: { account: AccountBalance; onPress?: () => void }) {
  const { theme } = useTheme();
  return (
    <Card onPress={onPress} padding={16} style={{ flex: 1, minWidth: 210 }}>
      <View style={styles.top}>
        <View style={[styles.icon, { backgroundColor: account.color + "20" }]}>
          <Icon name={account.icon} size={19} color={account.color} />
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <AppText variant="bodyStrong" numberOfLines={1}>
            {account.name}
          </AppText>
          <AppText variant="small" color={theme.colors.textMuted} numberOfLines={1}>
            {ACCOUNT_TYPE_LABEL[account.type]}
          </AppText>
        </View>
        <Icon name="chevron-right" size={16} color={theme.colors.textMuted} />
      </View>
      <View style={{ gap: 1 }}>
        <AppText variant="caption" color={theme.colors.textMuted}>
          Saldo actual
        </AppText>
        <AppText variant="amount" style={{ fontSize: 23 }} numberOfLines={1} adjustsFontSizeToFit>
          {formatCurrency(account.balance)}
        </AppText>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 14 },
  icon: { width: 38, height: 38, borderRadius: 11, alignItems: "center", justifyContent: "center" },
});
