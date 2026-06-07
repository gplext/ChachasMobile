import { Feather } from "@expo/vector-icons";
import React from "react";
import { Pressable, ScrollView, StyleSheet, Text } from "react-native";

import { CATEGORIES, type Category } from "@/constants/menu";
import { useColors } from "@/hooks/useColors";

export function CategoryFilter({
  selected,
  onSelect,
}: {
  selected: Category | "all";
  onSelect: (id: Category | "all") => void;
}) {
  const colors = useColors();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {CATEGORIES.map((c) => {
        const active = selected === c.id;
        return (
          <Pressable
            key={c.id}
            onPress={() => onSelect(c.id)}
            style={({ pressed }) => [
              styles.pill,
              {
                backgroundColor: active ? colors.primary : colors.card,
                borderColor: active ? colors.primary : colors.border,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <Feather
              name={c.icon}
              size={15}
              color={active ? colors.primaryForeground : colors.mutedForeground}
            />
            <Text
              style={[
                styles.label,
                {
                  color: active
                    ? colors.primaryForeground
                    : colors.cardForeground,
                  fontWeight: active ? "700" : "500",
                },
              ]}
            >
              {c.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: 20,
    gap: 10,
    paddingVertical: 4,
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
  },
  label: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
});
