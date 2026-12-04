import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import { StyleSheet, View } from "react-native";

import {
  AppText,
  Badge,
  Button,
  Card,
  EmptyState,
  Icon,
  ListSkeleton,
  Page,
  ProgressBar,
  SectionHeader,
  useToast,
} from "@/components/ui";
import { ContributionFormSheet } from "@/features/goals/contribution-form-sheet";
import { GoalFormSheet } from "@/features/goals/goal-form-sheet";
import {
  useContributions,
  useDeleteContribution,
  useDeleteGoal,
  useGoal,
  useUpdateGoal,
} from "@/hooks/use-finance";
import { confirmAction } from "@/lib/confirm";
import { daysUntil, formatDate } from "@/lib/dates";
import { formatCurrency } from "@/lib/money";
import { useTheme } from "@/theme";

export default function GoalDetailScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const toast = useToast();
  const { id } = useLocalSearchParams<{ id: string }>();
  const goalId = typeof id === "string" ? id : undefined;
  const { data: goal, isLoading, isRefetching, refetch } = useGoal(goalId);
  const { data: contributions = [], isLoading: loadingContributions } = useContributions(goalId);
  const update = useUpdateGoal();
  const remove = useDeleteGoal();
  const removeContribution = useDeleteContribution();
  const [editOpen, setEditOpen] = useState(false);
  const [contributionOpen, setContributionOpen] = useState(false);

  const onToggleComplete = async () => {
    if (!goal) return;
    try {
      await update.mutateAsync({
        id: goal.id,
        name: goal.name,
        targetAmount: goal.target_amount,
        accountId: goal.account_id,
        deadline: goal.deadline,
        color: goal.color,
        icon: goal.icon,
        isCompleted: !goal.is_completed,
      });
      toast.show(goal.is_completed ? "Objetivo reabierto." : "¡Objetivo completado!");
    } catch (error) {
      toast.show(error instanceof Error ? error.message : "No se pudo actualizar.", "error");
    }
  };

  const onDeleteGoal = async () => {
    if (!goal) return;
    const confirmed = await confirmAction({
      title: "Eliminar objetivo",
      message:
        "Se eliminarán también sus aportaciones y las transferencias asociadas. Esta acción no se puede deshacer.",
      confirmLabel: "Eliminar objetivo",
      destructive: true,
    });
    if (!confirmed) return;
    try {
      await remove.mutateAsync(goal.id);
      toast.show("Objetivo eliminado.");
      router.replace("/goals");
    } catch (error) {
      toast.show(error instanceof Error ? error.message : "No se pudo eliminar.", "error");
    }
  };

  const onDeleteContribution = async (contributionId: string) => {
    const confirmed = await confirmAction({
      title: "Eliminar aportación",
      message: "También se eliminará la transferencia asociada y se recalculará el ahorro.",
      confirmLabel: "Eliminar",
      destructive: true,
    });
    if (!confirmed) return;
    try {
      await removeContribution.mutateAsync(contributionId);
      toast.show("Aportación eliminada.");
    } catch (error) {
      toast.show(error instanceof Error ? error.message : "No se pudo eliminar.", "error");
    }
  };

  if (isLoading) {
    return (
      <Page title="Objetivo">
        <Card padding={18}>
          <ListSkeleton rows={3} />
        </Card>
      </Page>
    );
  }

  if (!goal) {
    return (
      <Page title="Objetivo no encontrado">
        <Card padding={18}>
          <EmptyState
            icon="target"
            title="Este objetivo no existe"
            description="Puede que se haya eliminado o que no tengas acceso."
            actionLabel="Volver a objetivos"
            onAction={() => router.replace("/goals")}
          />
        </Card>
      </Page>
    );
  }

  const completed = goal.is_completed || goal.percent >= 100;
  const days = goal.deadline ? daysUntil(goal.deadline) : null;

  return (
    <Page
      eyebrow="Objetivo de ahorro"
      title={goal.name}
      subtitle={
        goal.deadline
          ? days !== null && days >= 0
            ? `Fecha límite: ${formatDate(goal.deadline, "long")} · quedan ${days} días`
            : `Fecha límite superada: ${formatDate(goal.deadline, "long")}`
          : "Sin fecha límite"
      }
      actions={
        <>
          <Button label="Editar" icon="pencil" variant="secondary" onPress={() => setEditOpen(true)} />
          <Button
            label="Aportar"
            icon="plus"
            onPress={() => setContributionOpen(true)}
            disabled={completed}
          />
        </>
      }
      refreshing={isRefetching}
      onRefresh={refetch}
    >
      <Card padding={22} tone="primary">
        <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
          <View style={[styles.icon, { backgroundColor: goal.color + "20" }]}>
            <Icon name={goal.icon} size={28} color={goal.color} />
          </View>
          <View style={{ flex: 1, gap: 3 }}>
            <AppText variant="caption" color={theme.colors.textMuted}>
              Ahorrado
            </AppText>
            <AppText variant="amountLarge" style={{ fontSize: 34 }} numberOfLines={1} adjustsFontSizeToFit>
              {formatCurrency(goal.saved_amount)}
            </AppText>
            <AppText variant="small" color={theme.colors.textMuted}>
              de {formatCurrency(goal.target_amount)} · {goal.account_name ?? "Cuenta de ahorro"}
            </AppText>
          </View>
          <Badge
            label={completed ? "Completado" : `${Math.round(goal.percent)}%`}
            tone={completed ? "income" : "primary"}
            dot={completed}
          />
        </View>
        <View style={{ marginTop: 18, gap: 8 }}>
          <ProgressBar percent={goal.percent} color={completed ? theme.colors.income : goal.color} height={10} />
          <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 10 }}>
            <AppText variant="small" color={theme.colors.textMuted}>
              {completed
                ? "Has alcanzado tu objetivo"
                : `Te faltan ${formatCurrency(goal.remaining_amount)}`}
            </AppText>
            <AppText variant="smallStrong" color={goal.color}>
              {Math.round(goal.percent)} %
            </AppText>
          </View>
        </View>
      </Card>

      <View style={styles.actionsRow}>
        <Button
          label={goal.is_completed ? "Reabrir objetivo" : "Marcar completado"}
          icon={goal.is_completed ? "refresh-cw" : "check-circle"}
          variant="secondary"
          onPress={onToggleComplete}
          loading={update.isPending}
        />
        <Button
          label="Eliminar objetivo"
          icon="trash-2"
          variant="danger"
          onPress={onDeleteGoal}
          loading={remove.isPending}
        />
      </View>

      <Card padding={18}>
        <SectionHeader
          title="Aportaciones"
          subtitle={`${contributions.length} ${contributions.length === 1 ? "aportación registrada" : "aportaciones registradas"}`}
          actionLabel="Añadir"
          onAction={() => setContributionOpen(true)}
        />
        <View style={{ marginTop: 10 }}>
          {loadingContributions ? (
            <ListSkeleton rows={3} />
          ) : contributions.length === 0 ? (
            <EmptyState
              icon="hand-coins"
              title="Sin aportaciones todavía"
              description="Cada aportación moverá dinero desde otra cuenta a tu cuenta de ahorro."
              actionLabel="Hacer la primera aportación"
              onAction={() => setContributionOpen(true)}
            />
          ) : (
            contributions.map((contribution, index) => (
              <View key={contribution.id}>
                {index > 0 ? (
                  <View style={{ height: 1, backgroundColor: theme.colors.border, opacity: 0.6 }} />
                ) : null}
                <View style={styles.contributionRow}>
                  <View
                    style={[
                      styles.contributionIcon,
                      { backgroundColor: (contribution.account?.color ?? goal.color) + "1F" },
                    ]}
                  >
                    <Icon
                      name={contribution.account?.icon ?? "hand-coins"}
                      size={18}
                      color={contribution.account?.color ?? goal.color}
                    />
                  </View>
                  <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                    <AppText variant="bodyStrong" numberOfLines={1}>
                      {contribution.note || "Aportación"}
                    </AppText>
                    <AppText variant="small" color={theme.colors.textMuted} numberOfLines={1}>
                      {formatDate(contribution.contributed_on, "long")}
                      {contribution.account?.name ? ` · desde ${contribution.account.name}` : ""}
                    </AppText>
                  </View>
                  <View style={{ alignItems: "flex-end", gap: 4 }}>
                    <AppText variant="amount" color={theme.colors.income} style={{ fontSize: 15.5 }}>
                      +{formatCurrency(contribution.amount)}
                    </AppText>
                    <Button
                      label="Eliminar"
                      size="sm"
                      variant="ghost"
                      onPress={() => onDeleteContribution(contribution.id)}
                    />
                  </View>
                </View>
              </View>
            ))
          )}
        </View>
      </Card>

      <GoalFormSheet visible={editOpen} goal={goal} onClose={() => setEditOpen(false)} />
      <ContributionFormSheet
        visible={contributionOpen}
        goal={goal}
        onClose={() => setContributionOpen(false)}
      />
    </Page>
  );
}

const styles = StyleSheet.create({
  icon: { width: 58, height: 58, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  actionsRow: { flexDirection: "row", gap: 10, flexWrap: "wrap" },
  contributionRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10 },
  contributionIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
});
