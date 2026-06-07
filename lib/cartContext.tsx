import * as Haptics from "expo-haptics";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Platform } from "react-native";

import type { MenuItem } from "@/constants/menu";
import { useAuth } from "@/lib/authContext";
import {
  apiGetLoyalty,
  type ApiLoyaltyState,
} from "@/lib/api/loyalty";
import {
  apiPlaceOrder,
  apiGetOrderHistory,
  type ApiOrderHistory,
  type ApiOrderHistoryItem,
} from "@/lib/api/orders";
import { getMenuItems, type CartLine } from "@/lib/database";
import {
  defaultModifiers,
  isCustomizable,
  lineIdFor,
  modifierPriceDelta,
  type Modifiers,
} from "@/lib/modifiers";

// Re-export types so screens can import from cartContext as before
export type { CartLine };
export type OrderHistory = ApiOrderHistory;
export type OrderHistoryItem = ApiOrderHistoryItem;
export type LoyaltyState = ApiLoyaltyState;

type CartContextValue = {
  ready: boolean;
  lines: CartLine[];
  itemCount: number;
  subtotal: number;
  loyalty: LoyaltyState;
  add: (item: MenuItem, modifiers?: Modifiers | null) => void;
  increment: (lineId: string) => void;
  decrement: (lineId: string) => void;
  remove: (lineId: string) => void;
  clear: () => void;
  checkout: () => Promise<{ orderId: string; total: number; pointsEarned: number }>;
  refreshLoyalty: () => Promise<void>;
  reorder: (items: OrderHistoryItem[]) => Promise<{ added: number; skipped: string[] }>;
};

const EMPTY_LOYALTY: LoyaltyState = { points: 0, tier: "Bronze", totalOrders: 0, totalSpent: 0 };

const CartContext = createContext<CartContextValue | null>(null);

function buildLine(item: MenuItem, modifiers: Modifiers | null): CartLine {
  const effective = modifiers ?? (isCustomizable(item) ? defaultModifiers(item) : null);
  const unitPrice = item.price + (effective ? modifierPriceDelta(effective) : 0);
  return {
    lineId: lineIdFor(item.id, effective),
    item,
    quantity: 1,
    modifiers: effective,
    unitPrice,
  };
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user, ready: authReady } = useAuth();
  const [lines, setLines] = useState<CartLine[]>([]);
  const [loyalty, setLoyalty] = useState<LoyaltyState>(EMPTY_LOYALTY);

  // Fetch loyalty from ERP when user changes
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!user) {
        setLoyalty(EMPTY_LOYALTY);
        setLines([]);
        return;
      }
      try {
        const l = await apiGetLoyalty();
        if (!cancelled) setLoyalty(l);
      } catch {
        // Silently ignore — user will see 0 pts and it will refresh on next focus
      }
    })();
    return () => { cancelled = true; };
  }, [user]);

  const buzz = useCallback((style: Haptics.ImpactFeedbackStyle) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(style).catch(() => {});
    }
  }, []);

  const add = useCallback(
    (item: MenuItem, modifiers?: Modifiers | null) => {
      buzz(Haptics.ImpactFeedbackStyle.Light);
      const newLine = buildLine(item, modifiers ?? null);
      setLines((prev) => {
        const existing = prev.find((l) => l.lineId === newLine.lineId);
        if (existing) {
          return prev.map((l) =>
            l.lineId === newLine.lineId ? { ...l, quantity: l.quantity + 1 } : l,
          );
        }
        return [...prev, newLine];
      });
    },
    [buzz],
  );

  const increment = useCallback(
    (lineId: string) => {
      buzz(Haptics.ImpactFeedbackStyle.Light);
      setLines((prev) =>
        prev.map((l) => l.lineId === lineId ? { ...l, quantity: l.quantity + 1 } : l),
      );
    },
    [buzz],
  );

  const decrement = useCallback(
    (lineId: string) => {
      buzz(Haptics.ImpactFeedbackStyle.Light);
      setLines((prev) =>
        prev
          .map((l) => l.lineId === lineId ? { ...l, quantity: l.quantity - 1 } : l)
          .filter((l) => l.quantity > 0),
      );
    },
    [buzz],
  );

  const remove = useCallback(
    (lineId: string) => {
      buzz(Haptics.ImpactFeedbackStyle.Medium);
      setLines((prev) => prev.filter((l) => l.lineId !== lineId));
    },
    [buzz],
  );

  const clear = useCallback(() => setLines([]), []);

  const refreshLoyalty = useCallback(async () => {
    if (!user) { setLoyalty(EMPTY_LOYALTY); return; }
    try {
      const l = await apiGetLoyalty();
      setLoyalty(l);
    } catch {
      // Keep current loyalty state on error
    }
  }, [user]);

  const checkout = useCallback(async () => {
    if (!user) throw new Error("Please sign in to place an order.");
    const result = await apiPlaceOrder(lines);
    setLines([]);
    // Refresh loyalty balance after order
    try {
      const l = await apiGetLoyalty();
      setLoyalty(l);
    } catch {}
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
    return result;
  }, [lines, user]);

  const reorder = useCallback(
    async (items: OrderHistoryItem[]) => {
      const menu = await getMenuItems();
      // Match by itemId first, then fall back to name match
      const byId   = new Map(menu.map((m) => [m.id, m]));
      const byName = new Map(menu.map((m) => [m.name.toLowerCase(), m]));

      const newLines: CartLine[] = [];
      const skipped: string[] = [];

      for (const it of items) {
        const menuItem =
          byId.get(it.itemId) ?? byName.get(it.itemName.toLowerCase());

        if (!menuItem) {
          skipped.push(it.itemName);
          continue;
        }
        const line = buildLine(menuItem, it.modifiers ?? null);
        line.quantity = it.quantity;
        const existingIdx = newLines.findIndex((l) => l.lineId === line.lineId);
        if (existingIdx >= 0) {
          newLines[existingIdx] = {
            ...newLines[existingIdx],
            quantity: newLines[existingIdx].quantity + it.quantity,
          };
        } else {
          newLines.push(line);
        }
      }
      setLines(newLines);
      buzz(Haptics.ImpactFeedbackStyle.Medium);
      return {
        added:   newLines.reduce((s, l) => s + l.quantity, 0),
        skipped,
      };
    },
    [buzz],
  );

  const value = useMemo<CartContextValue>(() => {
    const itemCount = lines.reduce((s, l) => s + l.quantity, 0);
    const subtotal  = lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
    return {
      ready: authReady,
      lines,
      itemCount,
      subtotal,
      loyalty,
      add,
      increment,
      decrement,
      remove,
      clear,
      checkout,
      refreshLoyalty,
      reorder,
    };
  }, [
    authReady, lines, loyalty,
    add, increment, decrement, remove, clear, checkout, refreshLoyalty, reorder,
  ]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
