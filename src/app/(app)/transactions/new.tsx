import { useLocalSearchParams } from "expo-router";
import React from "react";

import { TransactionFormScreen } from "@/features/transactions/transaction-form";

export default function NewTransactionScreen() {
  const { type, accountId } = useLocalSearchParams<{ type?: string; accountId?: string }>();
  const initialType =
    type === "transfer" ? "transfer" : type === "income" ? "income" : "expense";
  return (
    <TransactionFormScreen
      initialType={initialType}
      initialAccountId={typeof accountId === "string" ? accountId : undefined}
    />
  );
}
