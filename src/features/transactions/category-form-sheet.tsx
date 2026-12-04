import React, { useEffect, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { AppText, Button, Icon, Input, Sheet, useToast } from "@/components/ui";
import { useCreateCategory, useUpdateCategory } from "@/hooks/use-finance";
import { CATEGORY_COLORS, CATEGORY_ICONS } from "@/lib/constants";
import { useTheme } from "@/theme";
import type { Category } from "@/types/database";

export function CategoryFormSheet({
  visible,
  kind,
  category,
  onClose,
  onCreated,
}: {
  visible: boolean;
  kind: "income" | "expense";
  category?: Category | null;
  onClose: () => void;
  onCreated: (category: Category) => void;
}) {
  const { theme } = useTheme();
  const toast = useToast();
  const create = useCreateCategory();
  const update = useUpdateCategory();
  const [name, setName] = useState("");
  const [icon, setIcon] = useState(CATEGORY_ICONS[0]);
  const [color, setColor] = useState(CATEGORY_COLORS[0]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;
    setError(null);
    setName(category?.name ?? "");
    setIcon(category?.icon ?? CATEGORY_ICONS[0]);
    setColor(category?.color ?? CATEGORY_COLORS[0]);
  }, [visible, category]);

  const submit = async () => {
    setError(null);
    if (name.trim().length < 2) {
      setError("Escribe un nombre de al menos 2 caracteres.");
      return;
    }
    try {
      const targetKind = category?.kind ?? kind;
      const saved = (category
        ? await update.mutateAsync({
            id: category.id,
            name: name.trim(),
            kind: targetKind,
            icon,
            color,
          })
        : await create.mutateAsync({ name: name.trim(), kind: targetKind, icon, color })) as Category;
      toast.show(category ? "Categoría actualizada." : "Categoría creada.");
      onCreated(saved);
      setName("");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar la categoría.");
    }
  };

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title={category ? "Editar categoría" : "Nueva categoría"}
      subtitle={
        category
          ? "Los cambios se aplican a los movimientos existentes."
          : kind === "income"
            ? "Se usará en tus ingresos."
            : "Se usará en tus gastos."
      }
      footer={
        <>
          <Button label="Cancelar" variant="ghost" onPress={onClose} />
          <Button
            label={category ? "Guardar" : "Crear"}
            icon={category ? "check" : "plus"}
            onPress={submit}
            loading={create.isPending || update.isPending}
          />
        </>
      }
    >
      <Input
        label="Nombre"
        placeholder="Ej. Mascotas"
        value={name}
        onChangeText={setName}
        error={error ?? undefined}
      />
      <View style={{ gap: 8 }}>
        <AppText variant="smallStrong" color={theme.colors.textSecondary}>
          Icono
        </AppText>
        <View style={styles.grid}>
          {CATEGORY_ICONS.map((option) => {
            const active = option === icon;
            return (
              <Pressable
                key={option}
                onPress={() => setIcon(option)}
                style={[
                  styles.iconCell,
                  {
                    backgroundColor: active ? color + "22" : theme.colors.surfaceRaised,
                    borderColor: active ? color : theme.colors.border,
                  },
                ]}
              >
                <Icon name={option} size={18} color={active ? color : theme.colors.textSecondary} />
              </Pressable>
            );
          })}
        </View>
      </View>
      <View style={{ gap: 8 }}>
        <AppText variant="smallStrong" color={theme.colors.textSecondary}>
          Color
        </AppText>
        <View style={styles.grid}>
          {CATEGORY_COLORS.map((option) => (
            <Pressable
              key={option}
              onPress={() => setColor(option)}
              style={[
                styles.colorCell,
                {
                  backgroundColor: option,
                  borderColor: option === color ? theme.colors.text : "transparent",
                },
              ]}
            >
              {option === color ? <Icon name="check" size={14} color="#081512" /> : null}
            </Pressable>
          ))}
        </View>
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  iconCell: {
    width: 42,
    height: 42,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  colorCell: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
});
