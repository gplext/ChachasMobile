import * as Crypto from "expo-crypto";
import * as SQLite from "expo-sqlite";

import { IMAGE_BY_ID, SEED_MENU, type Category, type MenuItem } from "@/constants/menu";
import { parseModifiers, type Modifiers } from "@/lib/modifiers";

let dbInstance: SQLite.SQLiteDatabase | null = null;

export async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (dbInstance) return dbInstance;
  const db = await SQLite.openDatabaseAsync("chacha_chai.db");
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      password_salt TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS menu_items (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      price REAL NOT NULL,
      description TEXT NOT NULL,
      tags TEXT NOT NULL,
      badge TEXT,
      calories INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      total REAL NOT NULL,
      points_earned INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      item_id TEXT NOT NULL,
      item_name TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      unit_price REAL NOT NULL,
      modifiers TEXT,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS loyalty_points (
      user_id INTEGER PRIMARY KEY,
      points INTEGER NOT NULL DEFAULT 0,
      total_orders INTEGER NOT NULL DEFAULT 0,
      total_spent REAL NOT NULL DEFAULT 0,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  try {
    await db.execAsync(`ALTER TABLE order_items ADD COLUMN modifiers TEXT`);
  } catch {
    // column already exists
  }

  await db.runAsync(`DELETE FROM menu_items`);
  for (const item of SEED_MENU) {
    await db.runAsync(
      `INSERT OR REPLACE INTO menu_items (id, name, category, price, description, tags, badge, calories)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        item.id,
        item.name,
        item.category,
        item.price,
        item.description,
        item.tags.join(","),
        item.badge ?? null,
        item.calories,
      ],
    );
  }

  dbInstance = db;
  return db;
}

export async function getMenuItems(): Promise<MenuItem[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{
    id: string;
    name: string;
    category: string;
    price: number;
    description: string;
    tags: string;
    badge: string | null;
    calories: number;
  }>(`SELECT id, name, category, price, description, tags, badge, calories FROM menu_items`);
  const order = new Map(SEED_MENU.map((m, i) => [m.id, i]));
  return rows
    .map((r) => ({
      id: r.id,
      name: r.name,
      category: r.category as Category,
      price: r.price,
      description: r.description,
      tags: r.tags ? r.tags.split(",") : [],
      badge: (r.badge as MenuItem["badge"]) ?? null,
      calories: r.calories,
      image: IMAGE_BY_ID[r.id] ?? IMAGE_BY_ID["tea"],
    }))
    .sort((a, b) => (order.get(a.id) ?? 99) - (order.get(b.id) ?? 99));
}

export type AuthUser = {
  id: number;
  name: string;
  email: string;
};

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
  const db = await getDb();
  const e = normalizeEmail(email);
  const existing = await db.getFirstAsync<{ id: number }>(
    `SELECT id FROM users WHERE email = ?`,
    [e],
  );
  if (existing) throw new Error("An account with that email already exists.");
  const salt = randomSalt();
  const hash = await hashPassword(password, salt);
  const result = await db.runAsync(
    `INSERT INTO users (name, email, password_hash, password_salt, created_at) VALUES (?, ?, ?, ?, ?)`,
    [name.trim(), e, hash, salt, Date.now()],
  );
  const id = result.lastInsertRowId;
  await db.runAsync(
    `INSERT OR IGNORE INTO loyalty_points (user_id, points, total_orders, total_spent) VALUES (?, 0, 0, 0)`,
    [id],
  );
  return { id, name: name.trim(), email: e };
}

export async function signIn(email: string, password: string): Promise<AuthUser> {
  const db = await getDb();
  const e = normalizeEmail(email);
  const row = await db.getFirstAsync<{
    id: number;
    name: string;
    email: string;
    password_hash: string;
    password_salt: string;
  }>(`SELECT id, name, email, password_hash, password_salt FROM users WHERE email = ?`, [e]);
  if (!row) throw new Error("No account found for that email.");
  const hash = await hashPassword(password, row.password_salt);
  if (hash !== row.password_hash) throw new Error("Incorrect password.");
  return { id: row.id, name: row.name, email: row.email };
}

export async function getUserById(id: number): Promise<AuthUser | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ id: number; name: string; email: string }>(
    `SELECT id, name, email FROM users WHERE id = ?`,
    [id],
  );
  return row ?? null;
}

export type LoyaltyState = {
  points: number;
  totalOrders: number;
  totalSpent: number;
};

export async function getLoyalty(userId: number): Promise<LoyaltyState> {
  const db = await getDb();
  const row = await db.getFirstAsync<{
    points: number;
    total_orders: number;
    total_spent: number;
  }>(
    `SELECT points, total_orders, total_spent FROM loyalty_points WHERE user_id = ?`,
    [userId],
  );
  return {
    points: row?.points ?? 0,
    totalOrders: row?.total_orders ?? 0,
    totalSpent: row?.total_spent ?? 0,
  };
}

export type CartLine = {
  lineId: string;
  item: MenuItem;
  quantity: number;
  modifiers: Modifiers | null;
  unitPrice: number;
};

export async function placeOrder(
  userId: number,
  lines: CartLine[],
): Promise<{ orderId: number; total: number; pointsEarned: number }> {
  const db = await getDb();
  const total = lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);
  const pointsEarned = Math.round(total / 2);
  const createdAt = Date.now();

  let orderId = 0;
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT OR IGNORE INTO loyalty_points (user_id, points, total_orders, total_spent) VALUES (?, 0, 0, 0)`,
      [userId],
    );
    const result = await db.runAsync(
      `INSERT INTO orders (user_id, created_at, total, points_earned) VALUES (?, ?, ?, ?)`,
      [userId, createdAt, total, pointsEarned],
    );
    orderId = result.lastInsertRowId;
    for (const line of lines) {
      await db.runAsync(
        `INSERT INTO order_items (order_id, item_id, item_name, quantity, unit_price, modifiers)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          orderId,
          line.item.id,
          line.item.name,
          line.quantity,
          line.unitPrice,
          line.modifiers ? JSON.stringify(line.modifiers) : null,
        ],
      );
    }
    await db.runAsync(
      `UPDATE loyalty_points SET points = points + ?, total_orders = total_orders + 1, total_spent = total_spent + ? WHERE user_id = ?`,
      [pointsEarned, total, userId],
    );
  });
  return { orderId, total, pointsEarned };
}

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

export async function getOrderHistory(userId: number): Promise<OrderHistory[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{
    id: number;
    created_at: number;
    total: number;
    points_earned: number;
    item_count: number;
    preview: string;
  }>(
    `SELECT o.id, o.created_at, o.total, o.points_earned,
            COALESCE(SUM(oi.quantity), 0) as item_count,
            COALESCE(GROUP_CONCAT(oi.item_name, ', '), '') as preview
     FROM orders o
     LEFT JOIN order_items oi ON oi.order_id = o.id
     WHERE o.user_id = ?
     GROUP BY o.id
     ORDER BY o.created_at DESC
     LIMIT 20`,
    [userId],
  );
  if (rows.length === 0) return [];
  const itemRows = await db.getAllAsync<{
    order_id: number;
    item_id: string;
    item_name: string;
    quantity: number;
    unit_price: number;
    modifiers: string | null;
  }>(
    `SELECT order_id, item_id, item_name, quantity, unit_price, modifiers
     FROM order_items
     WHERE order_id IN (${rows.map(() => "?").join(",")})
     ORDER BY id ASC`,
    rows.map((r) => r.id),
  );
  const itemsByOrder = new Map<number, OrderHistoryItem[]>();
  for (const ir of itemRows) {
    const list = itemsByOrder.get(ir.order_id) ?? [];
    list.push({
      itemId: ir.item_id,
      itemName: ir.item_name,
      quantity: ir.quantity,
      unitPrice: ir.unit_price,
      modifiers: parseModifiers(ir.modifiers),
    });
    itemsByOrder.set(ir.order_id, list);
  }
  return rows.map((r) => ({
    id: r.id,
    createdAt: r.created_at,
    total: r.total,
    pointsEarned: r.points_earned,
    itemCount: r.item_count,
    preview: r.preview,
    items: itemsByOrder.get(r.id) ?? [],
  }));
}
