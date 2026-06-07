import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

export function Logo({
  color = "#FFFFFF",
  accent = "#D4783A",
  size = "md",
}: {
  color?: string;
  accent?: string;
  size?: "sm" | "md" | "lg";
}) {
  const iconSize = size === "lg" ? 28 : size === "sm" ? 18 : 22;
  const textSize = size === "lg" ? 14 : size === "sm" ? 9 : 11;
  return (
    <View style={styles.row}>
      <Feather name="coffee" size={iconSize} color={accent} />
      <Text
        style={[
          styles.label,
          { color, fontSize: textSize, letterSpacing: textSize * 0.3 },
        ]}
      >
        CHAI
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  label: {
    fontFamily: "Inter_700Bold",
    fontWeight: "700",
  },
});
