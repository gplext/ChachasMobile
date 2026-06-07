import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Logo } from "@/components/Logo";
import type { FeatherIconName } from "@/constants/menu";
import { useColors } from "@/hooks/useColors";
import { useCart } from "@/lib/cartContext";

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { loyalty } = useCart();
  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? Math.max(insets.top, 24) : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: colors.dark }]}>
      <StatusBar style="light" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* Hero */}
        <View style={styles.hero}>
          <Image
            source={require("../../assets/images/hero.png")}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
          />
          <LinearGradient
            colors={["rgba(26,10,10,0.65)", "rgba(26,10,10,0.35)", "rgba(26,10,10,0.95)"]}
            style={StyleSheet.absoluteFill}
          />

          {/* Top bar */}
          <View style={[styles.topBar, { paddingTop: topPad + 8 }]}>
            <Logo color={colors.onDark} accent={colors.accent} size="md" />
            <View style={styles.pointsPill}>
              <Feather name="star" size={12} color={colors.accent} />
              <Text style={styles.pointsText}>
                {loyalty.points.toLocaleString()} pts
              </Text>
            </View>
          </View>

          {/* Hero content */}
          <View style={styles.heroContent}>
            <View style={styles.kicker}>
              <View style={[styles.kickerLine, { backgroundColor: colors.accent }]} />
              <Text style={[styles.kickerText, { color: colors.accent }]}>
                SOUTH ASIAN ARTISAN CHAI
              </Text>
            </View>

            <Text style={[styles.heroTitle, { color: colors.onDark }]}>
              Every sip{"\n"}feels{" "}
              <Text style={{ color: colors.accent }}>like home</Text>
            </Text>

            <Text style={[styles.heroSub, { color: colors.onDarkMuted }]}>
              Handcrafted teas and coffees rooted in South Asian tradition. From
              our signature masala chai to artisan cold brews — made with love,
              every cup.
            </Text>

            <View style={styles.heroActions}>
              <Pressable
                onPress={() => router.push("/menu")}
                style={({ pressed }) => [
                  styles.primaryBtn,
                  {
                    backgroundColor: colors.primary,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <Text style={styles.primaryBtnText}>Explore Our Menu</Text>
                <Feather name="arrow-right" size={18} color="#FFFFFF" />
              </Pressable>

              <Pressable
                onPress={() => router.push("/club")}
                style={({ pressed }) => [
                  styles.outlineBtn,
                  {
                    borderColor: "rgba(255,255,255,0.4)",
                    opacity: pressed ? 0.7 : 1,
                  },
                ]}
              >
                <Feather name="star" size={16} color={colors.onDark} />
                <Text style={[styles.outlineBtnText, { color: colors.onDark }]}>
                  Join Chacha Club
                </Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* Story */}
        <View style={styles.section}>
          <Text style={[styles.sectionKicker, { color: colors.accent }]}>
            OUR STORY
          </Text>
          <Text style={[styles.sectionTitle, { color: colors.onDark }]}>
            Crafted slowly, served{" "}
            <Text style={{ color: colors.accent }}>warmly</Text>
          </Text>
          <Text style={[styles.sectionBody, { color: colors.onDarkMuted }]}>
            Inspired by Chacha — the uncle who'd brew chai on a cast-iron stove
            for hours, never rushing, always sharing. Every blend in our shop
            honours that patience.
          </Text>
        </View>

        {/* Highlights */}
        <View style={styles.highlights}>
          {HIGHLIGHTS.map((h) => (
            <View
              key={h.title}
              style={[
                styles.highlightCard,
                {
                  backgroundColor: colors.darkSurface,
                  borderColor: "rgba(212,120,58,0.25)",
                },
              ]}
            >
              <View
                style={[
                  styles.highlightIcon,
                  { backgroundColor: "rgba(212,120,58,0.15)" },
                ]}
              >
                <Feather name={h.icon} size={18} color={colors.accent} />
              </View>
              <Text style={[styles.highlightTitle, { color: colors.onDark }]}>
                {h.title}
              </Text>
              <Text style={[styles.highlightBody, { color: colors.onDarkMuted }]}>
                {h.body}
              </Text>
            </View>
          ))}
        </View>

        {/* Visit */}
        <View style={[styles.visitCard, { backgroundColor: colors.primary }]}>
          <Feather name="map-pin" size={20} color="#FFFFFF" />
          <View style={{ flex: 1 }}>
            <Text style={styles.visitTitle}>Visit our flagship</Text>
            <Text style={styles.visitBody}>
              Shop 12, Zamzama Boulevard, Karachi{"\n"}Open daily · 7am – 11pm
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const HIGHLIGHTS: { icon: FeatherIconName; title: string; body: string }[] = [
  {
    icon: "award",
    title: "Single-origin leaf",
    body: "Sourced from family estates in Assam, Nilgiri and Kashmir.",
  },
  {
    icon: "heart",
    title: "Slow-brewed",
    body: "No shortcuts. Every cup simmered to release full aroma.",
  },
  {
    icon: "coffee",
    title: "Artisan blends",
    body: "Spice mixes ground in-house every morning, never pre-packed.",
  },
];

const styles = StyleSheet.create({
  container: { flex: 1 },
  hero: {
    minHeight: 640,
    paddingBottom: 32,
    position: "relative",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  pointsPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.12)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  pointsText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
    fontFamily: "Inter_600SemiBold",
  },
  heroContent: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 80,
    paddingBottom: 24,
    justifyContent: "flex-end",
  },
  kicker: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 18,
  },
  kickerLine: {
    width: 24,
    height: 2,
    borderRadius: 2,
  },
  kickerText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.6,
    fontFamily: "Inter_700Bold",
  },
  heroTitle: {
    fontSize: 52,
    lineHeight: 56,
    fontFamily: "PlayfairDisplay_700Bold",
    fontWeight: "700",
    marginBottom: 18,
  },
  heroSub: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 28,
    fontFamily: "Inter_400Regular",
  },
  heroActions: {
    gap: 12,
  },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    borderRadius: 999,
  },
  primaryBtnText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
  },
  outlineBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    borderRadius: 999,
    borderWidth: 1.5,
  },
  outlineBtnText: {
    fontSize: 15,
    fontWeight: "600",
    fontFamily: "Inter_600SemiBold",
  },
  section: {
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 8,
  },
  sectionKicker: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.6,
    fontFamily: "Inter_700Bold",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 32,
    lineHeight: 38,
    fontFamily: "PlayfairDisplay_700Bold",
    fontWeight: "700",
    marginBottom: 14,
  },
  sectionBody: {
    fontSize: 15,
    lineHeight: 22,
    fontFamily: "Inter_400Regular",
  },
  highlights: {
    paddingHorizontal: 24,
    paddingTop: 24,
    gap: 12,
  },
  highlightCard: {
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    gap: 10,
  },
  highlightIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  highlightTitle: {
    fontSize: 16,
    fontWeight: "700",
    fontFamily: "PlayfairDisplay_700Bold",
  },
  highlightBody: {
    fontSize: 13,
    lineHeight: 18,
    fontFamily: "Inter_400Regular",
  },
  visitCard: {
    marginHorizontal: 24,
    marginTop: 28,
    padding: 20,
    borderRadius: 20,
    flexDirection: "row",
    gap: 14,
    alignItems: "flex-start",
  },
  visitTitle: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
    fontFamily: "PlayfairDisplay_700Bold",
    marginBottom: 4,
  },
  visitBody: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 13,
    lineHeight: 20,
    fontFamily: "Inter_400Regular",
  },
});
