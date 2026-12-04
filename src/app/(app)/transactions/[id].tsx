import { useLocalSearchParams } from "expo-router";
import React from "react";

import { TransactionFormScreen } from "@/features/transactions/transaction-form";

export default function EditTransactionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <TransactionFormScreen id={typeof id === "string" ? id : undefined} />;
}
