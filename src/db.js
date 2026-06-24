import Dexie from "dexie";

const DB_NAME = "LoveDiningDB";
let dbPromise = null;

async function openDB() {
  const db = new Dexie(DB_NAME);
  db.version(1).stores({
    settings: "key",
    cart: "++rowId",
    orders: "++rowId, status, createdAt",
    bills: "++rowId, createdAt",
    dishes: "++id",
  });

  try {
    await db.open();
    return db;
  } catch (e) {
    // 数据库损坏时删除重建
    await new Promise((resolve) => {
      const req = indexedDB.deleteDatabase(DB_NAME);
      req.onsuccess = resolve; req.onerror = resolve; req.onblocked = resolve;
    });
    const db2 = new Dexie(DB_NAME);
    db2.version(1).stores({
      settings: "key",
      cart: "++rowId",
      orders: "++rowId, status, createdAt",
      bills: "++rowId, createdAt",
      dishes: "++id",
    });
    await db2.open();
    return db2;
  }
}

// 缓存 Promise，避免并发竞态：无论同时调用多少次 getDB()，openDB() 只执行一次
function getDB() {
  if (!dbPromise) dbPromise = openDB();
  return dbPromise;
}
export async function getSetting(key) {
  const db = await getDB();
  const row = await db.settings.get(key);
  return row?.value ?? null;
}
export async function setSetting(key, value) {
  const db = await getDB();
  await db.settings.put({ key, value });
}
export async function getAllSettings() {
  const db = await getDB();
  const all = await db.settings.toArray();
  const map = {};
  for (const r of all) map[r.key] = r.value;
  return map;
}

/* ======== 自定义分类 ======== */
export async function getCustomCategories() {
  const raw = await getSetting("customCategories");
  if (!raw) return [];
  try { return JSON.parse(raw); } catch { return []; }
}
export async function addCustomCategory(name) {
  const cats = await getCustomCategories();
  if (!cats.includes(name)) {
    cats.push(name);
    await setSetting("customCategories", JSON.stringify(cats));
  }
  return cats;
}

/* ======== 邀请码 ======== */
function generateInviteCode() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return `LOVE-${code}`;
}

const INVITE_CODE_RE = /^LOVE-[A-Z0-9]{4}$/;

function normalizeInviteCode(input) {
  return input.trim().toUpperCase();
}

export async function getRoomCode() {
  return (await getSetting("roomCode")) || (await getSetting("inviteCode"));
}

export async function createRoomCode() {
  const code = generateInviteCode();
  await setSetting("inviteCode", code);
  await setSetting("roomCode", code);
  return code;
}

export async function joinRoomCode(input) {
  const code = normalizeInviteCode(input);
  if (!INVITE_CODE_RE.test(code)) return false;
  await setSetting("roomCode", code);
  return true;
}

export async function regenerateRoomCode() {
  return createRoomCode();
}

export async function verifyInviteCode(input) {
  return INVITE_CODE_RE.test(normalizeInviteCode(input));
}

/* ======== 菜品管理 ======== */
export async function getAllDishes() {
  const db = await getDB();
  return await db.dishes.orderBy("id").toArray();
}

export async function addDish(dish) {
  const db = await getDB();
  const all = await db.dishes.toArray();
  const maxId = all.reduce((m, d) => Math.max(m, d.id || 0), 0);
  await db.dishes.put({ ...dish, id: maxId + 1 });
  return await getAllDishes();
}

export async function updateDish(id, data) {
  const db = await getDB();
  await db.dishes.update(id, data);
  return await getAllDishes();
}

export async function deleteDish(id) {
  const db = await getDB();
  await db.dishes.delete(id);
  return await getAllDishes();
}

/* ======== 购物车 ======== */
export async function getCart() {
  const db = await getDB();
  return await db.cart.toArray();
}
export async function addToCart(dish) {
  const db = await getDB();
  const all = await db.cart.toArray();
  const existing = all.find(i => i.id === dish.id);
  if (existing) await db.cart.update(existing.rowId, { qty: existing.qty + 1 });
  else await db.cart.put({ ...dish, qty: 1 });
  return await getCart();
}
export async function updateCartQty(rowId, qty) {
  const db = await getDB();
  if (qty <= 0) await db.cart.delete(rowId);
  else await db.cart.update(rowId, { qty });
  return await getCart();
}
export async function removeFromCart(rowId) {
  const db = await getDB();
  await db.cart.delete(rowId);
  return await getCart();
}
export async function clearCart() {
  const db = await getDB();
  await db.cart.clear();
}

/* ======== 订单 ======== */
export async function getOrders() {
  const db = await getDB();
  return await db.orders.orderBy("createdAt").reverse().toArray();
}
export async function createOrder(items, totalAmount, clientId = crypto.randomUUID()) {
  const db = await getDB();
  const order = {
    clientId,
    items: items.map(i => ({ name: i.name, price: i.price, qty: i.qty })),
    totalAmount, status: "waiting", createdAt: new Date().toISOString(),
  };
  const rowId = await db.orders.put(order);
  await clearCart();
  return { rowId, ...order };
}

export async function syncRemoteOrder(order) {
  const db = await getDB();
  const existing = order.clientId
    ? await db.orders.filter(o => o.clientId === order.clientId).first()
    : null;
  if (existing) {
    await db.orders.update(existing.rowId, {
      items: order.items,
      totalAmount: order.totalAmount,
      status: order.status || existing.status,
    });
    return { ...existing, ...order, rowId: existing.rowId };
  }
  const rowId = await db.orders.put({
    ...order,
    status: order.status || "waiting",
  });
  return { rowId, ...order };
}

export async function syncOrderStatus(clientId, status) {
  if (!clientId) return null;
  const db = await getDB();
  const existing = await db.orders.filter(o => o.clientId === clientId).first();
  if (!existing) return null;
  await db.orders.update(existing.rowId, { status });
  return { ...existing, status };
}
export async function updateOrderStatus(rowId, status) {
  const db = await getDB();
  await db.orders.update(rowId, { status });
}
export async function getActiveOrder() {
  const db = await getDB();
  return await db.orders.where("status").anyOf(["waiting", "cooking"]).last();
}

/* ======== 账单 ======== */
export async function getBills() {
  const db = await getDB();
  return await db.bills.orderBy("createdAt").reverse().toArray();
}
export async function createBill(orderId, total, splitType, note) {
  const db = await getDB();
  return await db.bills.put({
    orderId, total, splitType, note: note || "", createdAt: new Date().toISOString(),
  });
}

export default dbPromise;
