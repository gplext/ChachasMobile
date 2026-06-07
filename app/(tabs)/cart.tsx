import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { useCart } from "@/lib/cartContext";
import { summarizeModifiers } from "@/lib/modifiers";

export default function CartScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { lines, increment, decrement, remove, subtotal, checkout } = useCart();
  const [placing, setPlacing] = useState(false);
  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? Math.max(insets.top, 24) : insets.top;
  const bottomPad = isWeb ? 100 : insets.bottom + 90;

  const total = subtotal;

  const onPlaceOrder = async () => {
    if (lines.length === 0 || placing) return;
    setPlacing(true);
    try {
      const result = await checkout();
      const msg = `Order #${result.orderId} placed!\nYou earned ${result.pointsEarned} Chacha points.`;
      if (Platform.OS === "web") {
        // eslint-disable-next-line no-alert
        window.alert(msg);
      } else {
        Alert.alert("Order placed", msg, [
          { text: "View Club", onPress: () => router.push("/club") },
          { text: "OK", style: "cancel" },
        ]);
      }
    } finally {
      setPlacing(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />

      <View
        style={[
          styles.header,
          { backgroundColor: colors.dark, paddingTop: topPad + 16 },
        ]}
      >
        <Text style={[styles.kicker, { color: colors.accent }]}>YOUR ORDER</Text>
        <Text style={styles.title}>Cart</Text>
      </View>

      {lines.length === 0 ? (
        <View style={styles.empty}>
          <View
            style={[
              styles.emptyIcon,
              { backgroundColor: colors.secondary },
            ]}
          >
            <Feather name="shopping-bag" size={36} color={colors.primary} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
            Your cart is empty
          </Text>
          <Text style={[styles.emptyBody, { color: colors.mutedForeground }]}>
            Browse our menu and add something warm to start your order.
          </Text>
          <Pressable
            onPress={() => router.push("/menu")}
            style={({ pressed }) => [
              styles.emptyBtn,
              { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <Text style={styles.emptyBtnText}>Browse Menu</Text>
            <Feather name="arrow-right" size={16} color="#FFFFFF" />
          </Pressable>
        </View>
      ) : (
        <>
          <ScrollView
            contentContainerStyle={[
              styles.listContent,
              { paddingBottom: bottomPad + 200 },
            ]}
            showsVerticalScrollIndicator={false}
          >
            {lines.map((line) => {
              const mods = summarizeModifiers(line.modifiers);
              return (
                <View
                  key={line.lineId}
                  style={[
                    styles.row,
                    { backgroundColor: colors.card, borderColor: colors.border },
                  ]}
                >
                  <Image source={line.item.image} style={styles.thumb} contentFit="cover" />
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text
                      numberOfLines={2}
                      style={[styles.rowName, { color: colors.cardForeground }]}
                    >
                      {line.item.name}
                    </Text>
                    {mods ? (
                      <Text
                        numberOfLines={2}
                        style={[styles.rowMods, { color: colors.mutedForeground }]}
                      >
                        {mods}
                      </Text>
                    ) : null}
                    <Text style={[styles.rowPrice, { color: colors.accent }]}>
                      Rs {Math.round(line.unitPrice)}
                    </Text>

                    <View style={styles.qtyRow}>
                      <View
                        style={[
                          styles.qtyControls,
                          {
                            backgroundColor: colors.secondary,
                            borderColor: colors.border,
                          },
                        ]}
                      >
                        <Pressable
                          onPress={() => decrement(line.lineId)}
                          style={styles.qtyBtn}
                        >
                          <Feather name="minus" size={14} color={colors.primary} />
                        </Pressable>
                        <Text
                          style={[styles.qtyText, { color: colors.cardForeground }]}
                        >
                          {line.quantity}
                        </Text>
                        <Pressable
                          onPress={() => increment(line.lineId)}
                          style={styles.qtyBtn}
                        >
                          <Feather name="plus" size={14} color={colors.primary} />
                        </Pressable>
                      </View>
                      <Pressable onPress={() => remove(line.lineId)}>
                        <Feather name="trash-2" size={18} color={colors.mutedForeground} />
                      </Pressable>
                    </View>
                  </View>
                </View>
              );
            })}
          </ScrollView>

          <View
            style={[
              styles.summary,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                paddingBottom: bottomPad,
              },
            ]}
          >
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>
                Subtotal
              </Text>
              <Text style={[styles.summaryValue, { color: colors.cardForeground }]}>
                Rs {Math.round(subtotal)}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>
                Earn
              </Text>
              <Text style={[styles.summaryValue, { color: colors.accent }]}>
                +{Math.round(subtotal / 2)} pts
              </Text>
            </View>
            <View style={[styles.summaryRow, { marginTop: 6 }]}>
              <Text style={[styles.totalLabel, { color: colors.foreground }]}>
                Total
              </Text>
              <Text style={[styles.totalValue, { color: colors.accent }]}>
                Rs {Math.round(total)}
              </Text>
            </View>
            <Pressable
              onPress={onPlaceOrder}
              disabled={placing}
              style={({ pressed }) => [
                styles.placeBtn,
                {
                  backgroundColor: colors.primary,
                  opacity: pressed || placing ? 0.85 : 1,
                },
              ]}
            >
              <Text style={styles.placeBtnText}>
                {placing ? "Placing order..." : "Place Order"}
              </Text>
              <Feather name="arrow-right" size={18} color="#FFFFFF" />
            </Pressable>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 24,
    paddingBottom: 28,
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
    fontSize: 38,
    fontFamily: "PlayfairDisplay_700Bold",
    fontWeight: "700",
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
    gap: 14,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  emptyTitle: {
    fontSize: 22,
    fontFamily: "PlayfairDisplay_700Bold",
    fontWeight: "700",
  },
  emptyBody: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
    fontFamily: "Inter_400Regular",
  },
  emptyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 999,
    marginTop: 8,
  },
  emptyBtnText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
  },
  listContent: {
    padding: 20,
    gap: 12,
  },
  row: {
    flexDirection: "row",
    gap: 14,
    padding: 12,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 12,
  },
  thumb: {
    width: 84,
    height: 84,
    borderRadius: 12,
  },
  rowName: {
    fontSize: 16,
    fontFamily: "PlayfairDisplay_700Bold",
    fontWeight: "700",
  },
  rowPrice: {
    fontSize: 14,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
  },
  rowMods: {
    fontSize: 11,
    lineHeight: 15,
    fontFamily: "Inter_500Medium",
  },
  qtyRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 6,
  },
  qtyControls: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 999,
    borderWidth: 1,
    overflow: "hidden",
  },
  qtyBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  qtyText: {
    minWidth: 22,
    textAlign: "center",
    fontSize: 14,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
  },
  summary: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 24,
    paddingTop: 18,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    gap: 8,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  summaryLabel: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: "600",
    fontFamily: "Inter_600SemiBold",
  },
  totalLabel: {
    fontSize: 17,
    fontWeight: "700",
    fontFamily: "PlayfairDisplay_700Bold",
  },
  totalValue: {
    fontSize: 22,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
  },
  placeBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    borderRadius: 999,
    marginTop: 10,
  },
  placeBtnText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
  },
});
