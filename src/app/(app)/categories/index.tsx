import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import {
  AppText,
  Badge,
  Button,
  Card,
  EmptyState,
  Icon,
  Page,
  Segmented,
  useToast,
} from "@/components/ui";
import { CategoryFormSheet } from "@/features/transactions/category-form-sheet";
import { useCategories, useDeleteCategory } from "@/hooks/use-finance";
import { confirmAction } from "@/lib/confirm";
import { useTheme } from "@/theme";
import type { Category, CategoryKind } from "@/types/database";

export default function CategoriesScreen() {
  const { theme } = useTheme();
  const toast = useToast();
  const { data: categories = [], isRefetching, refetch } = useCategories();
  const remove = useDeleteCategory();
  const [kind, setKind] = useState<CategoryKind>("expense");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);

  const filtered = useMemo(
    () => categories.filter((category) => category.kind === kind),
    [categories, kind],
  );

  const openNew = () => {
    setEditing(null);
    setSheetOpen(true);
  };

  const onDelete = async (category: Category) => {
    if (category.is_system) {
      toast.show("Las categorías predeterminadas no se pueden eliminar. Puedes editarlas.", "info");
      return;
    }
    const confirmed = await confirmAction({
      title: "Eliminar categoría",
      message:
        "Los movimientos que la usen quedarán sin categoría y sus presupuestos se eliminarán. Esta acción no se puede deshacer.",
      confirmLabel: "Eliminar categoría",
      destructive: true,
    });
    if (!confirmed) return;
    try {
      await remove.mutateAsync(category.id);
      toast.show("Categoría eliminada.");
    } catch (error) {
      toast.show(error instanceof Error ? error.message : "No se pudo eliminar.", "error");
    }
  };

  return (
    <Page
      title="Categorías"
      subtitle="Organiza tus ingresos y gastos con categorías propias."
      actions={<Button label="Nueva categoría" icon="plus" onPress={openNew} />}
      refreshing={isRefetching}
      onRefresh={refetch}
    >
      <Segmented
        options={[
          { value: "expense", label: "Gastos" },
          { value: "income", label: "Ingresos" },
        ]}
        value={kind}
        onChange={(next) => setKind(next as CategoryKind)}
      />

      {filtered.length === 0 ? (
        <Card padding={18}>
          <EmptyState
            icon="shopping-bag"
            title="Sin categorías"
            description="Crea una categoría para clasificar tus movimientos."
            actionLabel="Crear categoría"
            onAction={openNew}
          />
        </Card>
      ) : (
        <Card padding={8}>
          {filtered.map((category, index) => (
            <View
              key={category.id}
              style={[
                styles.row,
                index > 0 && { borderTopWidth: 1, borderTopColor: theme.colors.border },
              ]}
            >
              <View style={[styles.icon, { backgroundColor: category.color + "1F" }]}>
                <Icon name={category.icon} size={19} color={category.color} />
              </View>
              <Pressable
                style={{ flex: 1, gap: 2 }}
                onPress={() => {
                  setEditing(category);
                  setSheetOpen(true);
                }}
              >
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <AppText variant="bodyStrong">{category.name}</AppText>
                  {category.is_system ? <Badge label="Predeterminada" tone="neutral" /> : null}
                </View>
                <AppText variant="small" color={theme.colors.textMuted}>
                  {category.kind === "income" ? "Ingreso" : "Gasto"}
                </AppText>
              </Pressable>
              <Pressable
                onPress={() => {
                  setEditing(category);
                  setSheetOpen(true);
                }}
                style={[styles.smallButton, { borderColor: theme.colors.border }]}
                accessibilityLabel={`Editar ${category.name}`}
              >
                <Icon name="pencil" size={15} color={theme.colors.textSecondary} />
              </Pressable>
              <Pressable
                onPress={() => onDelete(category)}
                style={[styles.smallButton, { borderColor: theme.colors.border }]}
                accessibilityLabel={`Eliminar ${category.name}`}
              >
                <Icon name="trash-2" size={15} color={theme.colors.expense} />
              </Pressable>
            </View>
          ))}
        </Card>
      )}

      <CategoryFormSheet
        visible={sheetOpen}
        kind={kind}
        category={editing}
        onClose={() => setSheetOpen(false)}
        onCreated={() => setSheetOpen(false)}
      />
    </Page>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 12, padding: 12 },
  icon: { width: 40, height: 40, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  smallButton: {
    width: 32,
    height: 32,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
