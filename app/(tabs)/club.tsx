import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useCallback, useState } from "react";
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

import type { FeatherIconName } from "@/constants/menu";
import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/lib/authContext";
import { useCart, type OrderHistory } from "@/lib/cartContext";
import { apiGetOrderHistory } from "@/lib/api/orders";
import { summarizeModifiers } from "@/lib/modifiers";

function tier(points: number) {
  if (points >= 1000) return { label: "Gold", next: null, progress: 1 };
  if (points >= 500)
    return {
      label: "Silver",
      next: { name: "Gold", remaining: 1000 - points },
      progress: (points - 500) / 500,
    };
  return {
    label: "Bronze",
    next: { name: "Silver", remaining: 500 - points },
    progress: points / 500,
  };
}

function formatDate(ts: number) {
  const d = new Date(ts);
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ClubScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { loyalty, refreshLoyalty, reorder } = useCart();
  const [reorderingId, setReorderingId] = useState<number | null>(null);

  const handleReorder = useCallback(
    async (order: OrderHistory) => {
      if (reorderingId !== null) return;
      if (order.items.length === 0) {
        Alert.alert(
          "Nothing to reorder",
          "We couldn't find the items from this order.",
        );
        return;
      }
      setReorderingId(order.id);
      try {
        const { added, skipped } = await reorder(order.items);
        if (added === 0) {
          Alert.alert(
            "Items unavailable",
            `None of the items from ${order.orderNumber ?? `order #${order.id}`} are on the menu anymore.`,
          );
          return;
        }
        if (skipped.length > 0) {
          Alert.alert(
            "Some items skipped",
            `${skipped.join(", ")} ${skipped.length === 1 ? "is" : "are"} no longer on the menu and ${skipped.length === 1 ? "was" : "were"} skipped.`,
          );
        }
        router.push("/(tabs)/cart");
      } catch (e) {
        Alert.alert("Couldn't reorder", (e as Error).message);
      } finally {
        setReorderingId(null);
      }
    },
    [reorder, reorderingId],
  );
  const { user, signOut } = useAuth();
  const [orders, setOrders] = useState<OrderHistory[]>([]);
  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? Math.max(insets.top, 24) : insets.top;

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      (async () => {
        await refreshLoyalty();
        if (!user) {
          if (!cancelled) setOrders([]);
          return;
        }
        const o = await apiGetOrderHistory();
        if (!cancelled) setOrders(o);
      })();
      return () => {
        cancelled = true;
      };
    }, [refreshLoyalty, user]),
  );

  const t = tier(loyalty.points);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        <View style={[styles.header, { paddingTop: topPad + 16 }]}>
          <LinearGradient
            colors={[colors.dark, "#3B1A18"]}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.headerTopRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.kicker, { color: colors.accent }]}>LOYALTY</Text>
              <Text style={styles.title}>Chacha Club</Text>
            </View>
            <Pressable
              onPress={signOut}
              style={({ pressed }) => [
                styles.logoutBtn,
                {
                  borderColor: "rgba(255,255,255,0.25)",
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              <Feather name="log-out" size={13} color="#FFFFFF" />
              <Text style={styles.logoutText}>Sign out</Text>
            </Pressable>
          </View>
          {user ? (
            <Text style={[styles.greeting, { color: colors.onDarkMuted }]}>
              Welcome back,{" "}
              <Text style={{ color: colors.onDark, fontWeight: "700" }}>
                {user.name}
              </Text>
            </Text>
          ) : null}
          <Text style={styles.subtitle}>
            Earn points on every order — unlock perks, free brews and member
            tastings.
          </Text>

          <View
            style={[
              styles.card,
              {
                backgroundColor: "rgba(255,255,255,0.06)",
                borderColor: "rgba(212,120,58,0.4)",
              },
            ]}
          >
            <View style={styles.cardHead}>
              <View>
                <Text style={[styles.tierLabel, { color: colors.onDarkMuted }]}>
                  Current tier
                </Text>
                <Text style={[styles.tierName, { color: colors.accent }]}>
                  {t.label}
                </Text>
              </View>
              <Feather name="award" size={28} color={colors.accent} />
            </View>

            <Text style={[styles.points, { color: colors.onDark }]}>
              {loyalty.points.toLocaleString()}
              <Text style={[styles.pointsUnit, { color: colors.onDarkMuted }]}>
                {"  "}pts
              </Text>
            </Text>

            {t.next ? (
              <>
                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${Math.max(4, Math.min(100, t.progress * 100))}%`,
                        backgroundColor: colors.accent,
                      },
                    ]}
                  />
                </View>
                <Text
                  style={[styles.progressText, { color: colors.onDarkMuted }]}
                >
                  {t.next.remaining} pts to {t.next.name}
                </Text>
              </>
            ) : (
              <Text style={[styles.progressText, { color: colors.accent }]}>
                Top tier unlocked. Thank you, friend.
              </Text>
            )}
          </View>

          <View style={styles.statsRow}>
            <Stat
              label="Orders"
              value={loyalty.totalOrders.toString()}
              colors={colors}
            />
            <Stat
              label="Spent"
              value={`Rs ${Math.round(loyalty.totalSpent)}`}
              colors={colors}
            />
            <Stat
              label="Tier"
              value={t.label}
              colors={colors}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Member perks
          </Text>
          <View style={{ gap: 10, marginTop: 12 }}>
            {PERKS.map((p) => (
              <View
                key={p.title}
                style={[
                  styles.perk,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <View
                  style={[
                    styles.perkIcon,
                    { backgroundColor: colors.secondary },
                  ]}
                >
                  <Feather name={p.icon} size={18} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={[styles.perkTitle, { color: colors.cardForeground }]}
                  >
                    {p.title}
                  </Text>
                  <Text
                    style={[styles.perkBody, { color: colors.mutedForeground }]}
                  >
                    {p.body}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Recent orders
          </Text>
          {orders.length === 0 ? (
            <View
              style={[
                styles.emptyOrder,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Feather name="clock" size={20} color={colors.mutedForeground} />
              <Text
                style={[styles.emptyOrderText, { color: colors.mutedForeground }]}
              >
                No orders yet — your first cup is waiting.
              </Text>
            </View>
          ) : (
            <View style={{ gap: 10, marginTop: 12 }}>
              {orders.map((o) => (
                <View
                  key={o.id}
                  style={[
                    styles.orderCard,
                    { backgroundColor: colors.card, borderColor: colors.border },
                  ]}
                >
                  <View style={styles.orderTop}>
                    <Text
                      style={[styles.orderId, { color: colors.cardForeground }]}
                    >
                      {o.orderNumber ?? `Order #${o.id}`}
                    </Text>
                    <Text style={[styles.orderTotal, { color: colors.accent }]}>
                      Rs {Math.round(o.total)}
                    </Text>
                  </View>
                  {o.items.length > 0 ? (
                    <View style={styles.orderItemList}>
                      {o.items.map((it, idx) => {
                        const mods = summarizeModifiers(it.modifiers);
                        return (
                          <View key={idx} style={styles.orderItemRow}>
                            <Text
                              numberOfLines={2}
                              style={[
                                styles.orderItems,
                                { color: colors.mutedForeground },
                              ]}
                            >
                              {it.quantity}× {it.itemName}
                              {mods ? (
                                <Text style={{ color: colors.mutedForeground }}>
                                  {"  ·  "}
                                  <Text style={styles.orderItemMods}>{mods}</Text>
                                </Text>
                              ) : null}
                            </Text>
                          </View>
                        );
                      })}
                    </View>
                  ) : (
                    <Text
                      numberOfLines={2}
                      style={[styles.orderItems, { color: colors.mutedForeground }]}
                    >
                      {o.preview || `${o.itemCount} items`}
                    </Text>
                  )}
                  <View style={styles.orderMeta}>
                    <Text
                      style={[
                        styles.orderMetaText,
                        { color: colors.mutedForeground },
                      ]}
                    >
                      {formatDate(o.createdAt)}
                    </Text>
                    <View style={styles.pointsBadge}>
                      <Feather name="star" size={11} color={colors.accent} />
                      <Text style={[styles.pointsBadgeText, { color: colors.accent }]}>
                        +{o.pointsEarned} pts
                      </Text>
                    </View>
                  </View>
                  <Pressable
                    onPress={() => handleReorder(o)}
                    disabled={reorderingId !== null}
                    style={({ pressed }) => [
                      styles.reorderBtn,
                      {
                        backgroundColor: colors.primary,
                        opacity:
                          reorderingId !== null
                            ? reorderingId === o.id
                              ? 0.85
                              : 0.5
                            : pressed
                              ? 0.85
                              : 1,
                      },
                    ]}
                  >
                    <Feather name="refresh-cw" size={13} color="#FFFFFF" />
                    <Text style={styles.reorderBtnText}>
                      {reorderingId === o.id ? "Adding…" : "Reorder"}
                    </Text>
                  </Pressable>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function Stat({
  label,
  value,
  colors,
}: {
  label: string;
  value: string;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View
      style={[
        styles.stat,
        {
          backgroundColor: "rgba(255,255,255,0.06)",
          borderColor: "rgba(255,255,255,0.1)",
        },
      ]}
    >
      <Text style={[styles.statValue, { color: colors.onDark }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.onDarkMuted }]}>
        {label}
      </Text>
    </View>
  );
}

const PERKS: { icon: FeatherIconName; title: string; body: string }[] = [
  {
    icon: "gift",
    title: "1 pt per Rs 2 spent",
    body: "Earn automatically — no card to swipe.",
  },
  {
    icon: "coffee",
    title: "Free chai at Silver",
    body: "500 pts unlocks a complimentary signature chai.",
  },
  {
    icon: "star",
    title: "Member tastings",
    body: "Gold tier members invited to seasonal blend launches.",
  },
];

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 24,
    paddingBottom: 28,
    overflow: "hidden",
  },
  headerTopRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  logoutText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "600",
    fontFamily: "Inter_600SemiBold",
  },
  greeting: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    marginTop: 4,
    marginBottom: 2,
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
    fontFamily: "PlayfairDisplay_700Bold",
    fontWeight: "700",
    marginBottom: 8,
  },
  subtitle: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 14,
    lineHeight: 20,
    fontFamily: "Inter_400Regular",
    marginBottom: 24,
  },
  card: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    gap: 12,
  },
  cardHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  tierLabel: {
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: "uppercase",
    fontFamily: "Inter_500Medium",
    marginBottom: 4,
  },
  tierName: {
    fontSize: 22,
    fontFamily: "PlayfairDisplay_700Bold",
    fontWeight: "700",
  },
  points: {
    fontSize: 56,
    fontFamily: "PlayfairDisplay_700Bold",
    fontWeight: "700",
    lineHeight: 60,
  },
  pointsUnit: {
    fontSize: 18,
    fontFamily: "Inter_500Medium",
    fontWeight: "500",
  },
  progressTrack: {
    height: 6,
    backgroundColor: "rgba(255,255,255,0.12)",
    borderRadius: 999,
    overflow: "hidden",
    marginTop: 4,
  },
  progressFill: {
    height: "100%",
    borderRadius: 999,
  },
  progressText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 16,
  },
  stat: {
    flex: 1,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    gap: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: "700",
    fontFamily: "PlayfairDisplay_700Bold",
  },
  statLabel: {
    fontSize: 11,
    letterSpacing: 0.6,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
  },
  section: {
    paddingHorizontal: 24,
    paddingTop: 28,
  },
  sectionTitle: {
    fontSize: 22,
    fontFamily: "PlayfairDisplay_700Bold",
    fontWeight: "700",
  },
  perk: {
    flexDirection: "row",
    gap: 12,
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: "center",
  },
  perkIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  perkTitle: {
    fontSize: 15,
    fontWeight: "700",
    fontFamily: "PlayfairDisplay_700Bold",
    marginBottom: 2,
  },
  perkBody: {
    fontSize: 13,
    lineHeight: 18,
    fontFamily: "Inter_400Regular",
  },
  emptyOrder: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 12,
  },
  emptyOrderText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    flex: 1,
  },
  orderCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 6,
  },
  orderTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  orderId: {
    fontSize: 15,
    fontWeight: "700",
    fontFamily: "PlayfairDisplay_700Bold",
  },
  orderTotal: {
    fontSize: 16,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
  },
  orderItems: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: "Inter_400Regular",
  },
  orderItemList: {
    gap: 2,
  },
  orderItemRow: {
    flexDirection: "row",
  },
  orderItemMods: {
    fontFamily: "Inter_500Medium",
    fontStyle: "italic",
  },
  orderMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  orderMetaText: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
  pointsBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  pointsBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
  },
  reorderBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    marginTop: 10,
  },
  reorderBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
  },
});
