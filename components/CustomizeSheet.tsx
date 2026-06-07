import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import React, { useEffect, useMemo, useState } from "react";
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import type { MenuItem } from "@/constants/menu";
import { useColors } from "@/hooks/useColors";
import {
  MILK_OPTIONS,
  SPICE_OPTIONS,
  SWEETNESS_OPTIONS,
  defaultModifiers,
  modifierPriceDelta,
  type Milk,
  type ModifierOption,
  type Modifiers,
  type Spice,
  type Sweetness,
} from "@/lib/modifiers";

type Props = {
  item: MenuItem | null;
  visible: boolean;
  onClose: () => void;
  onConfirm: (modifiers: Modifiers) => void;
};

export function CustomizeSheet({ item, visible, onClose, onConfirm }: Props) {
  const colors = useColors();
  const [modifiers, setModifiers] = useState<Modifiers | null>(null);

  useEffect(() => {
    if (visible && item) {
      setModifiers(defaultModifiers(item));
    }
  }, [visible, item]);

  const total = useMemo(() => {
    if (!item || !modifiers) return 0;
    return item.price + modifierPriceDelta(modifiers);
  }, [item, modifiers]);

  if (!item || !modifiers) {
    return (
      <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
        <View style={styles.backdrop} />
      </Modal>
    );
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityLabel="Dismiss customize sheet"
        />
        <View
          style={[
            styles.sheet,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
        <View style={styles.handle} />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          <View style={styles.headerRow}>
            <Image source={item.image} style={styles.thumb} contentFit="cover" />
            <View style={{ flex: 1 }}>
              <Text style={[styles.kicker, { color: colors.accent }]}>
                CUSTOMIZE YOUR DRINK
              </Text>
              <Text
                numberOfLines={2}
                style={[styles.title, { color: colors.cardForeground }]}
              >
                {item.name}
              </Text>
              <Text
                numberOfLines={2}
                style={[styles.desc, { color: colors.mutedForeground }]}
              >
                {item.description}
              </Text>
            </View>
            <Pressable onPress={onClose} hitSlop={10} style={styles.closeBtn}>
              <Feather name="x" size={20} color={colors.mutedForeground} />
            </Pressable>
          </View>

          <Section title="Milk" colors={colors}>
            <Options
              options={MILK_OPTIONS}
              value={modifiers.milk}
              onSelect={(v: Milk) => setModifiers((m) => (m ? { ...m, milk: v } : m))}
              colors={colors}
            />
          </Section>

          <Section title="Sweetness" colors={colors}>
            <Options
              options={SWEETNESS_OPTIONS}
              value={modifiers.sweetness}
              onSelect={(v: Sweetness) =>
                setModifiers((m) => (m ? { ...m, sweetness: v } : m))
              }
              colors={colors}
            />
          </Section>

          <Section title="Spice" colors={colors}>
            <Options
              options={SPICE_OPTIONS}
              value={modifiers.spice}
              onSelect={(v: Spice) =>
                setModifiers((m) => (m ? { ...m, spice: v } : m))
              }
              colors={colors}
            />
          </Section>
        </ScrollView>

        <View
          style={[
            styles.footer,
            { borderColor: colors.border, backgroundColor: colors.card },
          ]}
        >
          <View style={styles.footerSummary}>
            <Text style={[styles.footerLabel, { color: colors.mutedForeground }]}>
              Total
            </Text>
            <Text style={[styles.footerPrice, { color: colors.accent }]}>
              Rs {Math.round(total)}
            </Text>
          </View>
          <Pressable
            onPress={() => onConfirm(modifiers)}
            style={({ pressed }) => [
              styles.addBtn,
              { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <Feather name="plus" size={16} color="#FFFFFF" />
            <Text style={styles.addBtnText}>Add to order</Text>
          </Pressable>
        </View>
        </View>
      </View>
    </Modal>
  );
}

function Section({
  title,
  colors,
  children,
}: {
  title: string;
  colors: ReturnType<typeof useColors>;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.cardForeground }]}>
        {title}
      </Text>
      <View style={styles.optionRow}>{children}</View>
    </View>
  );
}

function Options<T extends string>({
  options,
  value,
  onSelect,
  colors,
}: {
  options: ModifierOption<T>[];
  value: T;
  onSelect: (v: T) => void;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <>
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            onPress={() => onSelect(opt.value)}
            style={({ pressed }) => [
              styles.option,
              {
                backgroundColor: selected ? colors.primary : colors.secondary,
                borderColor: selected ? colors.primary : colors.border,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <Text
              style={[
                styles.optionLabel,
                { color: selected ? "#FFFFFF" : colors.cardForeground },
              ]}
            >
              {opt.label}
            </Text>
            {opt.priceDelta ? (
              <Text
                style={[
                  styles.optionDelta,
                  {
                    color: selected ? "rgba(255,255,255,0.85)" : colors.accent,
                  },
                ]}
              >
                +Rs {opt.priceDelta}
              </Text>
            ) : null}
          </Pressable>
        );
      })}
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  sheet: {
    maxHeight: "92%",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    paddingTop: 8,
    ...(Platform.OS === "web"
      ? { boxShadow: "0 -8px 24px rgba(0,0,0,0.18)" }
      : {
          shadowColor: "#000",
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.15,
          shadowRadius: 16,
          elevation: 8,
        }),
  },
  handle: {
    alignSelf: "center",
    width: 44,
    height: 5,
    borderRadius: 999,
    backgroundColor: "rgba(0,0,0,0.15)",
    marginBottom: 8,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 18,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginTop: 4,
  },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: 14,
  },
  closeBtn: {
    padding: 4,
  },
  kicker: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.4,
    fontFamily: "Inter_700Bold",
    marginBottom: 4,
  },
  title: {
    fontSize: 18,
    fontFamily: "PlayfairDisplay_700Bold",
    fontWeight: "700",
    marginBottom: 4,
  },
  desc: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: "Inter_400Regular",
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    fontWeight: "700",
    letterSpacing: 0.4,
  },
  optionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
  },
  optionLabel: {
    fontSize: 13,
    fontWeight: "600",
    fontFamily: "Inter_600SemiBold",
  },
  optionDelta: {
    fontSize: 11,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: Platform.OS === "ios" ? 32 : 18,
    borderTopWidth: 1,
  },
  footerSummary: {
    flex: 0,
  },
  footerLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  footerPrice: {
    fontSize: 22,
    fontFamily: "PlayfairDisplay_700Bold",
    fontWeight: "700",
  },
  addBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 999,
  },
  addBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
  },
});
