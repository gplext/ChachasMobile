import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Redirect } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Logo } from "@/components/Logo";
import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/lib/authContext";

type Mode = "signin" | "signup";

export default function AuthScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, ready, signIn, signUp } = useAuth();
  const [mode, setMode] = useState<Mode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!ready) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.dark }]}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  if (user) return <Redirect href="/(tabs)" />;

  const submit = async () => {
    setError(null);
    if (!email.trim() || !password) {
      setError("Email and password are required.");
      return;
    }
    if (mode === "signup" && !name.trim()) {
      setError("Please tell us your name.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setBusy(true);
    try {
      if (mode === "signup") {
        await signUp(name, email, password);
      } else {
        await signIn(email, password);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.dark }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <StatusBar style="light" />
      <LinearGradient
        colors={[colors.dark, "#3B1A18", colors.dark]}
        style={StyleSheet.absoluteFill}
      />
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: insets.top + 32,
            paddingBottom: insets.bottom + 32,
          },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.brand}>
          <Logo size="lg" />
          <Text style={[styles.brandTitle, { color: colors.onDark }]}>
            Chacha Chai
          </Text>
          <Text style={[styles.brandTag, { color: colors.accent }]}>
            SOUTH ASIAN ARTISAN CHAI
          </Text>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: "rgba(255,255,255,0.06)", borderColor: "rgba(212,120,58,0.35)" },
          ]}
        >
          <View style={styles.toggleRow}>
            {(["signin", "signup"] as Mode[]).map((m) => {
              const active = m === mode;
              return (
                <Pressable
                  key={m}
                  onPress={() => {
                    setMode(m);
                    setError(null);
                  }}
                  style={[
                    styles.toggleBtn,
                    {
                      backgroundColor: active ? colors.accent : "transparent",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.toggleText,
                      { color: active ? colors.dark : colors.onDarkMuted },
                    ]}
                  >
                    {m === "signin" ? "Sign in" : "Create account"}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.title, { color: colors.onDark }]}>
            {mode === "signin" ? "Welcome back" : "Join Chacha Club"}
          </Text>
          <Text style={[styles.subtitle, { color: colors.onDarkMuted }]}>
            {mode === "signin"
              ? "Sign in to track your orders and points."
              : "Earn points on every order, unlock free brews and tastings."}
          </Text>

          {mode === "signup" ? (
            <Field
              icon="user"
              placeholder="Full name"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
              colors={colors}
            />
          ) : null}
          <Field
            icon="mail"
            placeholder="Email address"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            colors={colors}
          />
          <Field
            icon="lock"
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            colors={colors}
          />

          {error ? (
            <View style={styles.errorBox}>
              <Feather name="alert-circle" size={14} color="#FFB4B4" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <Pressable
            onPress={submit}
            disabled={busy}
            style={({ pressed }) => [
              styles.submit,
              {
                backgroundColor: colors.accent,
                opacity: busy ? 0.7 : pressed ? 0.85 : 1,
              },
            ]}
          >
            {busy ? (
              <ActivityIndicator color={colors.dark} />
            ) : (
              <>
                <Text style={[styles.submitText, { color: colors.dark }]}>
                  {mode === "signin" ? "Sign in" : "Create account"}
                </Text>
                <Feather name="arrow-right" size={16} color={colors.dark} />
              </>
            )}
          </Pressable>

          <Pressable
            onPress={() => {
              setMode(mode === "signin" ? "signup" : "signin");
              setError(null);
            }}
            style={styles.switchRow}
          >
            <Text style={[styles.switchText, { color: colors.onDarkMuted }]}>
              {mode === "signin"
                ? "New here? "
                : "Already a member? "}
              <Text style={{ color: colors.accent, fontWeight: "700" }}>
                {mode === "signin" ? "Create an account" : "Sign in"}
              </Text>
            </Text>
          </Pressable>
        </View>

        <Text style={[styles.footer, { color: colors.onDarkMuted }]}>
          Your account is stored securely on this device.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({
  icon,
  colors,
  ...props
}: React.ComponentProps<typeof TextInput> & {
  icon: React.ComponentProps<typeof Feather>["name"];
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View
      style={[
        styles.field,
        { backgroundColor: "rgba(0,0,0,0.25)", borderColor: "rgba(255,255,255,0.1)" },
      ]}
    >
      <Feather name={icon} size={16} color={colors.onDarkMuted} />
      <TextInput
        {...props}
        placeholderTextColor="rgba(255,255,255,0.45)"
        style={[styles.input, { color: colors.onDark }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 24,
    justifyContent: "center",
  },
  brand: {
    alignItems: "center",
    marginBottom: 28,
    gap: 8,
  },
  brandTitle: {
    fontSize: 32,
    fontFamily: "PlayfairDisplay_700Bold",
    fontWeight: "700",
  },
  brandTag: {
    fontSize: 10,
    letterSpacing: 1.8,
    fontFamily: "Inter_700Bold",
    fontWeight: "700",
  },
  card: {
    padding: 22,
    borderRadius: 24,
    borderWidth: 1,
    gap: 14,
  },
  toggleRow: {
    flexDirection: "row",
    backgroundColor: "rgba(0,0,0,0.25)",
    borderRadius: 999,
    padding: 4,
    marginBottom: 4,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 999,
    alignItems: "center",
  },
  toggleText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600",
  },
  title: {
    fontSize: 26,
    fontFamily: "PlayfairDisplay_700Bold",
    fontWeight: "700",
    marginTop: 4,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 18,
    fontFamily: "Inter_400Regular",
    marginBottom: 6,
  },
  field: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === "ios" ? 14 : 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  input: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(139,34,50,0.25)",
    borderColor: "rgba(255,180,180,0.3)",
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
  },
  errorText: {
    color: "#FFD7D7",
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    flex: 1,
  },
  submit: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 999,
    marginTop: 4,
  },
  submitText: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    fontWeight: "700",
  },
  switchRow: {
    alignItems: "center",
    paddingTop: 4,
  },
  switchText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  footer: {
    textAlign: "center",
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginTop: 18,
  },
});
