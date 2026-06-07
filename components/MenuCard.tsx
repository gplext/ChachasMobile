import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import type { MenuItem } from "@/constants/menu";
import { useColors } from "@/hooks/useColors";

export function MenuCard({
  item,
  quantity,
  customizable,
  onAdd,
}: {
  item: MenuItem;
  quantity: number;
  customizable?: boolean;
  onAdd: () => void;
}) {
  const colors = useColors();
  const label = customizable
    ? quantity > 0
      ? `Customize (${quantity})`
      : "Customize & add"
    : quantity > 0
      ? `Add another (${quantity})`
      : "Add to order";

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View style={styles.imageWrap}>
        <Image source={item.image} style={styles.image} contentFit="cover" />
        {item.badge ? (
          <View
            style={[
              styles.badge,
              {
                backgroundColor:
                  item.badge === "Bestseller" ? colors.accent : colors.primary,
              },
            ]}
          >
            <Text style={styles.badgeText}>{item.badge}</Text>
          </View>
        ) : null}
        <View style={styles.calBadge}>
          <Text style={styles.calText}>{item.calories} kcal</Text>
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.topRow}>
          <Text
            numberOfLines={2}
            style={[styles.name, { color: colors.cardForeground }]}
          >
            {item.name}
          </Text>
          <Text style={[styles.price, { color: colors.accent }]}>
            Rs {item.price}
          </Text>
        </View>

        <Text
          numberOfLines={2}
          style={[styles.desc, { color: colors.mutedForeground }]}
        >
          {item.description}
        </Text>

        <View style={styles.tagRow}>
          {item.tags.slice(0, 3).map((t) => (
            <View
              key={t}
              style={[
                styles.tag,
                {
                  backgroundColor: colors.secondary,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text style={[styles.tagText, { color: colors.mutedForeground }]}>
                {t}
              </Text>
            </View>
          ))}
        </View>

        <Pressable
          onPress={onAdd}
          style={({ pressed }) => [
            styles.addBtn,
            { backgroundColor: colors.dark, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <Feather name={customizable ? "sliders" : "plus"} size={15} color="#FFFFFF" />
          <Text style={styles.addText}>{label}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 1,
    overflow: "hidden",
  },
  imageWrap: {
    width: "100%",
    aspectRatio: 1,
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  badge: {
    position: "absolute",
    top: 8,
    left: 8,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.3,
  },
  calBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  calText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "600",
    fontFamily: "Inter_600SemiBold",
  },
  body: {
    padding: 12,
    gap: 8,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 8,
  },
  name: {
    flex: 1,
    fontSize: 14,
    fontFamily: "PlayfairDisplay_700Bold",
    fontWeight: "700",
    lineHeight: 18,
  },
  price: {
    fontSize: 14,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
  },
  desc: {
    fontSize: 11,
    lineHeight: 15,
    fontFamily: "Inter_400Regular",
  },
  tagRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
  },
  tag: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  tagText: {
    fontSize: 10,
    fontWeight: "500",
    fontFamily: "Inter_500Medium",
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 11,
    borderRadius: 999,
    marginTop: 2,
  },
  addText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
    fontFamily: "Inter_600SemiBold",
  },
});
