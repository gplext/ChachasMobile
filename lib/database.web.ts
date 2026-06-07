import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";

import { SEED_MENU, type MenuItem } from "@/constants/menu";
import { parseModifiers, type Modifiers } from "@/lib/modifiers";

export async function getMenuItems(): Promise<MenuItem[]> {
  return SEED_MENU;
}

export type AuthUser = {
  id: number;
  name: string;
  email: string;
};

export type LoyaltyState = {
  points: number;
  totalOrders: number;
  totalSpent: number;
};

export type CartLine = {
  lineId: string;
  item: MenuItem;
  quantity: number;
  modifiers: Modifiers | null;
  unitPrice: number;
};

export type OrderHistoryItem = {
  itemId: string;
  itemName: string;
  quantity: number;
  unitPrice: number;
  modifiers: Modifiers | null;
};

export type OrderHistory = {
  id: number;
  createdAt: number;
  total: number;
  pointsEarned: number;
  itemCount: number;
  preview: string;
  items: OrderHistoryItem[];
};

type StoredUser = {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  passwordSalt: string;
  createdAt: number;
};

const USERS_KEY = "chacha.users";
const loyaltyKey = (uid: number) => `chacha.loyalty.${uid}`;
const ordersKey = (uid: number) => `chacha.orders.${uid}`;

let users: StoredUser[] = [];
let nextUserId = 1;
let loaded = false;

const loyaltyByUser = new Map<number, LoyaltyState>();
const ordersByUser = new Map<number, OrderHistory[]>();
const nextOrderIdByUser = new Map<number, number>();

async function ensureLoaded() {
  if (loaded) return;
  try {
    const raw = await AsyncStorage.getItem(USERS_KEY);
    if (raw) {
      users = JSON.parse(raw);
      nextUserId = users.reduce((m, u) => Math.max(m, u.id), 0) + 1;
    }
  } catch {
    users = [];
  }
  loaded = true;
}

async function persistUsers() {
  await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
}

async function loadUserData(uid: number) {
  if (loyaltyByUser.has(uid) && ordersByUser.has(uid)) return;
  try {
    const [l, o] = await Promise.all([
      AsyncStorage.getItem(loyaltyKey(uid)),
      AsyncStorage.getItem(ordersKey(uid)),
    ]);
    loyaltyByUser.set(
      uid,
      l ? JSON.parse(l) : { points: 0, totalOrders: 0, totalSpent: 0 },
    );
    const parsed: OrderHistory[] = o ? JSON.parse(o) : [];
    const list: OrderHistory[] = parsed.map((x) => ({
      ...x,
      items: Array.isArray(x.items)
        ? x.items.map((it) => ({
            itemId: it.itemId,
            itemName: it.itemName,
            quantity: it.quantity,
            unitPrice: it.unitPrice,
            modifiers: parseModifiers(it.modifiers),
          }))
        : [],
    }));
    ordersByUser.set(uid, list);
    nextOrderIdByUser.set(
      uid,
      list.reduce((m, x) => Math.max(m, x.id), 0) + 1,
    );
  } catch {
    loyaltyByUser.set(uid, { points: 0, totalOrders: 0, totalSpent: 0 });
    ordersByUser.set(uid, []);
    nextOrderIdByUser.set(uid, 1);
  }
}

async function persistUserData(uid: number) {
  await Promise.all([
    AsyncStorage.setItem(
      loyaltyKey(uid),
      JSON.stringify(loyaltyByUser.get(uid) ?? {}),
    ),
    AsyncStorage.setItem(
      ordersKey(uid),
      JSON.stringify(ordersByUser.get(uid) ?? []),
    ),
  ]);
}

export async function getDb() {
  await ensureLoaded();
  return null;
}

async function hashPassword(password: string, salt: string): Promise<string> {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${salt}::${password}`,
  );
}

function randomSalt(): string {
  const bytes = Crypto.getRandomBytes(16);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export async function signUp(
  name: string,
  email: string,
  password: string,
): Promise<AuthUser> {
  await ensureLoaded();
  const e = normalizeEmail(email);
  if (users.some((u) => u.email === e)) {
    throw new Error("An account with that email already exists.");
  }
  const salt = randomSalt();
  const hash = await hashPassword(password, salt);
  const user: StoredUser = {
    id: nextUserId++,
    name: name.trim(),
    email: e,
    passwordHash: hash,
    passwordSalt: salt,
    createdAt: Date.now(),
  };
  users.push(user);
  await persistUsers();
  return { id: user.id, name: user.name, email: user.email };
}

export async function signIn(email: string, password: string): Promise<AuthUser> {
  await ensureLoaded();
  const e = normalizeEmail(email);
  const u = users.find((x) => x.email === e);
  if (!u) throw new Error("No account found for that email.");
  const hash = await hashPassword(password, u.passwordSalt);
  if (hash !== u.passwordHash) throw new Error("Incorrect password.");
  return { id: u.id, name: u.name, email: u.email };
}

export async function getUserById(id: number): Promise<AuthUser | null> {
  await ensureLoaded();
  const u = users.find((x) => x.id === id);
  return u ? { id: u.id, name: u.name, email: u.email } : null;
}

export async function getLoyalty(userId: number): Promise<LoyaltyState> {
  await loadUserData(userId);
  return { ...(loyaltyByUser.get(userId) ?? { points: 0, totalOrders: 0, totalSpent: 0 }) };
}

export async function placeOrder(
  userId: number,
  lines: CartLine[],
): Promise<{ orderId: number; total: number; pointsEarned: number }> {
  await loadUserData(userId);
  const total = lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
  const pointsEarned = Math.round(total / 2);
  const orderId = nextOrderIdByUser.get(userId) ?? 1;
  nextOrderIdByUser.set(userId, orderId + 1);
  const itemCount = lines.reduce((s, l) => s + l.quantity, 0);
  const preview = lines.map((l) => l.item.name).join(", ");
  const items: OrderHistoryItem[] = lines.map((l) => ({
    itemId: l.item.id,
    itemName: l.item.name,
    quantity: l.quantity,
    unitPrice: l.unitPrice,
    modifiers: l.modifiers,
  }));
  const list = ordersByUser.get(userId) ?? [];
  list.unshift({
    id: orderId,
    createdAt: Date.now(),
    total,
    pointsEarned,
    itemCount,
    preview,
    items,
  });
  ordersByUser.set(userId, list);
  const cur = loyaltyByUser.get(userId) ?? { points: 0, totalOrders: 0, totalSpent: 0 };
  loyaltyByUser.set(userId, {
    points: cur.points + pointsEarned,
    totalOrders: cur.totalOrders + 1,
    totalSpent: cur.totalSpent + total,
  });
  await persistUserData(userId);
  return { orderId, total, pointsEarned };
}

export async function getOrderHistory(userId: number): Promise<OrderHistory[]> {
  await loadUserData(userId);
  return (ordersByUser.get(userId) ?? []).slice(0, 20);
}

export { SEED_MENU };
