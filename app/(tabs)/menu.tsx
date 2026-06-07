import { StatusBar } from "expo-status-bar";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CategoryFilter } from "@/components/CategoryFilter";
import { CustomizeSheet } from "@/components/CustomizeSheet";
import { MenuCard } from "@/components/MenuCard";
import { type Category, type MenuItem } from "@/constants/menu";
import { useColors } from "@/hooks/useColors";
import { useCart } from "@/lib/cartContext";
import { getMenuItems } from "@/lib/database";
import { isCustomizable, type Modifiers } from "@/lib/modifiers";

export default function MenuScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { add, lines, ready } = useCart();
  const [selected, setSelected] = useState<Category | "all">("all");
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [customizing, setCustomizing] = useState<MenuItem | null>(null);
  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? Math.max(insets.top, 24) : insets.top;

  const handleAdd = (item: MenuItem) => {
    if (isCustomizable(item)) {
      setCustomizing(item);
    } else {
      add(item);
    }
  };

  const handleConfirm = (modifiers: Modifiers) => {
    if (!customizing) return;
    add(customizing, modifiers);
    setCustomizing(null);
  };

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    (async () => {
      const items = await getMenuItems();
      if (!cancelled) {
        setMenu(items);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [ready]);

  const items = useMemo(
    () =>
      selected === "all" ? menu : menu.filter((m) => m.category === selected),
    [menu, selected],
  );

  const qtyById = useMemo(() => {
    const m = new Map<string, number>();
    lines.forEach((l) =>
      m.set(l.item.id, (m.get(l.item.id) ?? 0) + l.quantity),
    );
    return m;
  }, [lines]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        numColumns={2}
        showsVerticalScrollIndicator={false}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <>
            <View
              style={[
                styles.header,
                {
                  backgroundColor: colors.primary,
                  paddingTop: topPad + 16,
                },
              ]}
            >
              <Text style={[styles.kicker, { color: colors.accent }]}>DISCOVER</Text>
              <Text style={styles.title}>Our Menu</Text>
              <Text style={styles.subtitle}>
                From warming masala chai to refreshing cold brews — each drink
                and dish crafted with care and tradition.
              </Text>
            </View>
            <View style={styles.filterWrap}>
              <CategoryFilter selected={selected} onSelect={setSelected} />
            </View>
          </>
        }
        ListEmptyComponent={
          loading ? (
            <View style={styles.empty}>
              <ActivityIndicator color={colors.primary} />
            </View>
          ) : (
            <View style={styles.empty}>
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                Nothing here yet. Try a different category.
              </Text>
            </View>
          )
        }
        renderItem={({ item }) => (
          <MenuCard
            item={item}
            quantity={qtyById.get(item.id) ?? 0}
            customizable={isCustomizable(item)}
            onAdd={() => handleAdd(item)}
          />
        )}
      />

      <CustomizeSheet
        item={customizing}
        visible={customizing !== null}
        onClose={() => setCustomizing(null)}
        onConfirm={handleConfirm}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 24,
    paddingBottom: 28,
    marginHorizontal: -16,
    marginTop: -16,
  },
  kicker: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.6,
    fontFamily: "Inter_700Bold",
    marginBottom: 10,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 40,
    lineHeight: 46,
    fontFamily: "PlayfairDisplay_700Bold",
    fontWeight: "700",
    marginBottom: 10,
  },
  subtitle: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 13,
    lineHeight: 19,
    fontFamily: "Inter_400Regular",
  },
  filterWrap: {
    paddingVertical: 14,
    marginHorizontal: -16,
  },
  list: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 120,
  },
  row: {
    gap: 12,
    marginBottom: 12,
  },
  empty: {
    paddingVertical: 60,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
});
