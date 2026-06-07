import type { Category, MenuItem } from "@/constants/menu";

export type Milk = "whole" | "oat" | "almond" | "skim";
export type Sweetness = "none" | "less" | "regular" | "extra";
export type Spice = "none" | "mild" | "regular" | "extra";

export type Modifiers = {
  milk: Milk;
  sweetness: Sweetness;
  spice: Spice;
};

export type ModifierOption<T extends string> = {
  value: T;
  label: string;
  priceDelta?: number;
};

export const MILK_OPTIONS: ModifierOption<Milk>[] = [
  { value: "whole", label: "Whole milk" },
  { value: "skim", label: "Skim milk" },
  { value: "oat", label: "Oat milk", priceDelta: 30 },
  { value: "almond", label: "Almond milk", priceDelta: 40 },
];

export const SWEETNESS_OPTIONS: ModifierOption<Sweetness>[] = [
  { value: "none", label: "No sugar" },
  { value: "less", label: "Less sweet" },
  { value: "regular", label: "Regular" },
  { value: "extra", label: "Extra sweet" },
];

export const SPICE_OPTIONS: ModifierOption<Spice>[] = [
  { value: "none", label: "No spice" },
  { value: "mild", label: "Mild" },
  { value: "regular", label: "Regular" },
  { value: "extra", label: "Extra", priceDelta: 10 },
];

const MILK_VALUES: readonly Milk[] = ["whole", "oat", "almond", "skim"];
const SWEETNESS_VALUES: readonly Sweetness[] = [
  "none",
  "less",
  "regular",
  "extra",
];
const SPICE_VALUES: readonly Spice[] = ["none", "mild", "regular", "extra"];

const DRINK_CATEGORIES: Category[] = ["hot", "cold", "teas"];

export function isCustomizable(item: MenuItem): boolean {
  return DRINK_CATEGORIES.includes(item.category);
}

export function defaultModifiers(item: MenuItem): Modifiers {
  return {
    milk: "whole",
    sweetness: "regular",
    spice: item.category === "teas" ? "regular" : "none",
  };
}

export function modifierPriceDelta(modifiers: Modifiers): number {
  const milk = MILK_OPTIONS.find((o) => o.value === modifiers.milk)?.priceDelta ?? 0;
  const sweet =
    SWEETNESS_OPTIONS.find((o) => o.value === modifiers.sweetness)?.priceDelta ?? 0;
  const spice = SPICE_OPTIONS.find((o) => o.value === modifiers.spice)?.priceDelta ?? 0;
  return milk + sweet + spice;
}

export function modifiersKey(modifiers: Modifiers | null | undefined): string {
  if (!modifiers) return "-|-|-";
  return `${modifiers.milk}|${modifiers.sweetness}|${modifiers.spice}`;
}

export function lineIdFor(itemId: string, modifiers: Modifiers | null | undefined): string {
  return `${itemId}::${modifiersKey(modifiers)}`;
}

function labelFor<T extends string>(
  options: ModifierOption<T>[],
  value: T,
): string {
  return options.find((o) => o.value === value)?.label ?? value;
}

export function summarizeModifiers(modifiers: Modifiers | null | undefined): string {
  if (!modifiers) return "";
  const parts: string[] = [];
  parts.push(labelFor(MILK_OPTIONS, modifiers.milk));
  parts.push(labelFor(SWEETNESS_OPTIONS, modifiers.sweetness));
  if (modifiers.spice !== "none") {
    parts.push(`${labelFor(SPICE_OPTIONS, modifiers.spice)} spice`);
  }
  return parts.join(" · ");
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function pickEnum<T extends string>(
  value: unknown,
  allowed: readonly T[],
  fallback: T,
): T {
  return typeof value === "string" && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : fallback;
}

export function parseModifiers(raw: unknown): Modifiers | null {
  if (raw === null || raw === undefined || raw === "") return null;
  let parsed: unknown = raw;
  if (typeof raw === "string") {
    try {
      parsed = JSON.parse(raw);
    } catch {
      return null;
    }
  }
  const obj = asRecord(parsed);
  if (!obj) return null;
  return {
    milk: pickEnum(obj.milk, MILK_VALUES, "whole"),
    sweetness: pickEnum(obj.sweetness, SWEETNESS_VALUES, "regular"),
    spice: pickEnum(obj.spice, SPICE_VALUES, "none"),
  };
}
