import { useMemo, useState, useCallback, useEffect, lazy, Suspense } from "react";
import {
  getCart, addToCart, updateCartQty, removeFromCart,
  getOrders, createOrder, updateOrderStatus, getActiveOrder,
  getBills, createBill, getSetting, setSetting, getAllSettings,
  getAllDishes, addDish, updateDish, deleteDish,
  initInviteCode, getCustomCategories, addCustomCategory,
} from "./db.js";
import { getTranslation } from "./i18n/index.js";
import Toast from "./components/Toast.jsx";
import TabBar from "./components/TabBar.jsx";

const LoginPage = lazy(() => import("./pages/LoginPage.jsx"));
const MenuPage = lazy(() => import("./pages/MenuPage.jsx"));
const OrderPage = lazy(() => import("./pages/OrderPage.jsx"));
const BillPage = lazy(() => import("./pages/BillPage.jsx"));
const ProfilePage = lazy(() => import("./pages/ProfilePage.jsx"));
const DishManager = lazy(() => import("./components/DishManager.jsx"));

const PAGE_LOADING = (
  <div className="app" style={{ display: "grid", placeItems: "center" }}>
    <div className="loading-spin" />
  </div>
);

export default function App() {
  const [activeTab, setActiveTab] = useState("menu");
  const [dishes, setDishes] = useState([]);
  const [cart, setCart] = useState([]);
  const [activeOrder, setActiveOrder] = useState(null);
  const [bills, setBills] = useState([]);
  const [orderCount, setOrderCount] = useState(0);
  const [totalSpent, setTotalSpent] = useState(0);
  const [role, setRole] = useState("customer");
  const [urgeLeft, setUrgeLeft] = useState(3);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dishManagerOpen, setDishManagerOpen] = useState(false);
  const [inviteCode, setInviteCode] = useState("");
  const [nickname, setNickname] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [lang, setLang] = useState("zh");
  const [customCats, setCustomCats] = useState([]);
  const [themeOverride, setThemeOverride] = useState("auto");

  useEffect(() => {
    const applyTheme = () => {
      let resolvedTheme;
      if (themeOverride === "light" || themeOverride === "dark") {
        resolvedTheme = themeOverride;
      } else {
        const hour = new Date().getHours();
        resolvedTheme = (hour >= 7 && hour < 18) ? "light" : "dark";
      }
      document.documentElement.setAttribute("data-theme", resolvedTheme);
      const metaTheme = document.querySelector('meta[name="theme-color"]');
      const metaStatus = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
      if (metaTheme) {
        metaTheme.content = resolvedTheme === "dark" ? "#1c1c1e" : "#ffffff";
      }
      if (metaStatus) {
        metaStatus.content = resolvedTheme === "dark" ? "black-translucent" : "default";
      }
    };
    applyTheme();
    const timer = setInterval(applyTheme, 60000);
    return () => clearInterval(timer);
  }, [themeOverride]);

  const t = useMemo(() => getTranslation(lang), [lang]);

  const showToast = useCallback((msg, type) => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2200);
  }, []);

  useEffect(() => {
    (async () => {
      await initInviteCode();
      const settings = await getAllSettings();
      if (settings.role) setRole(settings.role);
      if (settings.inviteCode) setInviteCode(settings.inviteCode);
      if (settings.nickname) setNickname(settings.nickname);
      if (settings.isLoggedIn === "true") setIsAuthenticated(true);
      if (settings.lang) setLang(settings.lang);
      if (settings.theme) setThemeOverride(settings.theme);
      const cats = await getCustomCategories();
      setCustomCats(cats);
      const allD = await getAllDishes();
      setDishes(allD);
      const cartData = await getCart();
      setCart(cartData);
      const activeOrd = await getActiveOrder();
      if (activeOrd) setActiveOrder(activeOrd);
      const allBills = await getBills();
      setBills(allBills);
      const allOrders = await getOrders();
      setOrderCount(allOrders.length);
      const spent = allBills.reduce((s, b) => s + (b.total || 0), 0);
      setTotalSpent(spent);
      setLoading(false);
    })();
  }, []);

  const handleAddToCart = useCallback(async (dish) => {
    const updated = await addToCart(dish);
    setCart(updated);
    showToast(`${t.toast.added} ${dish.name}`, "success");
  }, [showToast, t]);

  const handleRemoveFromCart = useCallback(async (id) => {
    const updated = await removeFromCart(id);
    setCart(updated);
  }, []);

  const handleUpdateCartQty = useCallback(async (id, qty) => {
    const updated = await updateCartQty(id, qty);
    setCart(updated);
  }, []);

  const handleOrder = useCallback(async () => {
    const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
    const order = await createOrder(cart, total);
    setCart([]);
    setActiveOrder(order);
    setOrderCount(prev => prev + 1);
    setActiveTab("order");
    showToast(t.toast.ordered, "success");
  }, [cart, showToast, t]);

  const handleChefAction = useCallback(async (action) => {
    if (!activeOrder) return;
    let newStatus;
    if (action === "accept") newStatus = "cooking";
    else if (action === "complete") newStatus = "done";
    else if (action === "reject") newStatus = "waiting";
    await updateOrderStatus(activeOrder.rowId, newStatus);
    const updated = { ...activeOrder, status: newStatus };
    setActiveOrder(updated);
    showToast(
      action === "accept" ? t.toast.accepted :
      action === "complete" ? t.toast.completed : t.toast.rejected,
      "success"
    );
  }, [activeOrder, showToast, t]);

  const handleSettle = useCallback(async (splitType, note) => {
    if (!activeOrder) return;
    await createBill(activeOrder.rowId, activeOrder.totalAmount, splitType, note);
    const allBills = await getBills();
    setBills(allBills);
    const spent = allBills.reduce((s, b) => s + (b.total || 0), 0);
    setTotalSpent(spent);
    await updateOrderStatus(activeOrder.rowId, "done");
    setActiveOrder(null);
    showToast(t.toast.settled, "success");
  }, [activeOrder, showToast, t]);

  const handleSaveDish = useCallback(async (editId, data) => {
    if (editId) {
      const updated = await updateDish(editId, data);
      setDishes(updated);
      showToast(t.toast.updated, "success");
    } else {
      const updated = await addDish(data);
      setDishes(updated);
      showToast(t.toast.added_new, "success");
    }
  }, [showToast, t]);

  const handleDeleteDish = useCallback(async (id) => {
    const updated = await deleteDish(id);
    setDishes(updated);
    showToast(t.toast.deleted, "success");
  }, [showToast, t]);

  const handleLogin = useCallback(async (name) => {
    setNickname(name);
    await setSetting("isLoggedIn", "true");
    setIsAuthenticated(true);
    showToast(`${t.toast.welcome} ${name}!`, "success");
  }, [showToast, t]);

  const handleLogout = useCallback(async () => {
    await setSetting("isLoggedIn", "false");
    setIsAuthenticated(false);
    setNickname("");
    showToast(t.toast.logged_out, "success");
  }, [showToast, t]);

  const handleSetLang = useCallback(async (newLang) => {
    setLang(newLang);
    await setSetting("lang", newLang);
  }, []);

  const handleSetTheme = useCallback(async (newTheme) => {
    setThemeOverride(newTheme);
    await setSetting("theme", newTheme);
  }, []);

  const handleAddCategory = useCallback(async (name) => {
    const updated = await addCustomCategory(name);
    setCustomCats(updated);
    showToast(`${t.dish_manager.add_category}: ${name}`, "success");
  }, [showToast, t]);

  const handleSetRole = useCallback(async (r) => {
    setRole(r);
    await setSetting("role", r);
    showToast(`${t.profile.role_switched}${r === "customer" ? t.login.role_customer : t.login.role_chef}`, "success");
  }, [showToast, t]);

  const handleRegenerateCode = useCallback(async () => {
    await initInviteCode();
    const code = await getSetting("inviteCode");
    setInviteCode(code);
    try { await navigator.clipboard.writeText(code); } catch(e) {}
    showToast(t.profile.regenerated, "success");
  }, [showToast, t]);

  if (loading) return PAGE_LOADING;

  return (
    <div className="app">
      <Toast msg={toast?.msg} type={toast?.type} />
      <Suspense fallback={PAGE_LOADING}>
        {!isAuthenticated ? (
          <LoginPage role={role} setRole={handleSetRole} onLogin={handleLogin} savedInviteCode={inviteCode} t={t} showToast={showToast} />
        ) : (
          <>
            {activeTab === "menu" && <MenuPage dishes={dishes} cart={cart} onAdd={handleAddToCart} onRemove={handleRemoveFromCart} onUpdateQty={handleUpdateCartQty} onOrder={handleOrder} onManageDishes={() => setDishManagerOpen(true)} role={role} nickname={nickname} t={t} customCats={customCats} />}
            {activeTab === "order" && <OrderPage activeOrder={activeOrder} role={role} urgeLeft={urgeLeft} setUrgeLeft={setUrgeLeft} onChefAction={handleChefAction} t={t} />}
            {activeTab === "bill" && <BillPage activeOrder={activeOrder} bills={bills} onSettle={handleSettle} t={t} />}
            {activeTab === "me" && <ProfilePage role={role} setRole={handleSetRole} orderCount={orderCount} totalSpent={totalSpent} inviteCode={inviteCode} onRegenerateCode={handleRegenerateCode} onOpenDishManager={() => setDishManagerOpen(true)} onLogout={handleLogout} t={t} lang={lang} onSetLang={handleSetLang} themeOverride={themeOverride} onSetTheme={handleSetTheme} showToast={showToast} />}
          </>
        )}
      </Suspense>
      {isAuthenticated && <TabBar activeTab={activeTab} setActiveTab={setActiveTab} t={t} />}
      {isAuthenticated && dishManagerOpen && (
        <Suspense fallback={null}>
          <DishManager dishes={dishes} onClose={() => setDishManagerOpen(false)} onSave={handleSaveDish} onDelete={handleDeleteDish} t={t} customCats={customCats} onAddCategory={handleAddCategory} />
        </Suspense>
      )}
    </div>
  );
}
