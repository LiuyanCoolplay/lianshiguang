import Dexie from "dexie";

const DB_NAME = "LoveDiningDB";
let dbInstance = null;

async function openDB() {
  if (dbInstance) return dbInstance;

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
    dbInstance = db;
  } catch (e) {
    // 如果数据库损坏，删除重建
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
    dbInstance = db2;
  }

  // 默认菜品数据（首次使用时填充）
  const count = await dbInstance.dishes.count();
  if (count === 0) {
    await dbInstance.dishes.bulkPut([
      { id: 1, name: "番茄炒蛋", category: "热菜", price: 18, time: "12 分钟", desc: "酸甜口，适合配米饭，可备注少油。", color: "pink", tag: "家常必点" },
      { id: 2, name: "香煎鸡腿饭", category: "主食", price: 32, time: "18 分钟", desc: "厨师拿手菜，外焦里嫩，默认配米饭。", color: "blue", tag: "今日推荐" },
      { id: 3, name: "酸辣土豆丝", category: "热菜", price: 16, time: "10 分钟", desc: "清爽下饭，支持免辣、少醋备注。", color: "yellow", tag: "快手菜" },
      { id: 4, name: "草莓气泡水", category: "饮品", price: 12, time: "3 分钟", desc: "饭后小甜水，默认少冰。", color: "rose", tag: "甜蜜饮品" },
      { id: 5, name: "可乐鸡翅", category: "热菜", price: 28, time: "22 分钟", desc: "今日推荐，甜咸适中，份量足。", color: "green", tag: "今日推荐" },
      { id: 6, name: "芒果布丁", category: "甜点", price: 15, time: "5 分钟", desc: "饭后甜点，冰镇更佳。", color: "yellow", tag: "甜蜜甜品" },
      { id: 7, name: "红烧排骨", category: "热菜", price: 38, time: "30 分钟", desc: "软烂入味，搭配米饭绝佳。", color: "purple", tag: "大菜推荐" },
      { id: 8, name: "凉拌黄瓜", category: "凉菜", price: 10, time: "5 分钟", desc: "清爽开胃，夏日必备。", color: "green", tag: "快手菜" },
    ]);
  }
  return dbInstance;
}

function getDB() { return dbInstance || openDB(); }

/* ======== 设置 ======== */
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

export async function initInviteCode() {
  const existing = await getSetting("inviteCode");
  if (!existing) await setSetting("inviteCode", generateInviteCode());
}

export async function verifyInviteCode(input) {
  const code = await getSetting("inviteCode");
  if (!code) {
    await initInviteCode();
    return true;
  }
  return input.trim().toUpperCase() === code.trim().toUpperCase();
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
export async function createOrder(items, totalAmount) {
  const db = await getDB();
  const order = {
    items: items.map(i => ({ name: i.name, price: i.price, qty: i.qty })),
    totalAmount, status: "waiting", createdAt: new Date().toISOString(),
  };
  const rowId = await db.orders.put(order);
  await clearCart();
  return { rowId, ...order };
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

export default dbInstance;
