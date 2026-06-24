import { useState, useMemo } from "react";

const categories = ["推荐", "热菜", "主食", "凉菜", "甜点", "饮品"];

function DishVisual({ color, image }) {
  return (
    <div className={`dish-visual ${!image ? color : ""}`}>
      {image ? <img src={image} alt="" /> : null}
    </div>
  );
}

export default function MenuPage({ dishes, cart, onAdd, onRemove, onClearCart, onUpdateQty, onOrder, onManageDishes, role, nickname, t, customCats }) {
  const [activeCat, setActiveCat] = useState("推荐");
  const [search, setSearch] = useState("");
  const [cartOpen, setCartOpen] = useState(false);

  const catLabels = useMemo(() => ({
    "推荐": t.menu.categories.recommend,
    "热菜": t.menu.categories.hot,
    "主食": t.menu.categories.staple,
    "凉菜": t.menu.categories.cold,
    "甜点": t.menu.categories.dessert,
    "饮品": t.menu.categories.drink,
  }), [t]);

  const allCategories = useMemo(() => {
    const base = [...categories];
    for (const c of customCats) { if (!base.includes(c)) base.push(c); }
    return base;
  }, [customCats]);

  const filtered = useMemo(() => {
    let list = activeCat === "推荐" ? dishes : dishes.filter(d => d.category === activeCat);
    if (search.trim()) {
      const s = search.trim().toLowerCase();
      list = list.filter(d =>
        d.name.toLowerCase().includes(s) ||
        (d.desc || "").toLowerCase().includes(s) ||
        (d.category || "").toLowerCase().includes(s)
      );
    }
    return list;
  }, [activeCat, search, dishes]);

  const count = cart.reduce((s, i) => s + i.qty, 0);
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);

  return (
    <div className="page-body">
      <header className="page-header menu-header">
        <div className="menu-header-row">
          <div className="user-chip">
            <div className={role === "chef" ? "avatar blue" : "avatar"}>{role === "chef" ? "厨" : "顾"}</div>
            <div className="user-chip-text">
              <span className="user-chip-sub">{role === "chef" ? t.login.role_chef_desc : t.login.role_customer_desc}</span>
              <span className="user-chip-name">{nickname || t.menu.guest} {role === "chef" ? t.menu.chef_cooking : t.menu.customer_ordering}</span>
            </div>
          </div>
          <span className="online-dot" />
        </div>

        <h1 className="menu-title">{t.menu.title}</h1>
        <p className="menu-sub">{t.menu.subtitle}</p>

        <div className="menu-header-actions">
          <div className="search-box menu-search">
            <svg className="search-icon-svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
            </svg>
            <input placeholder={t.menu.search_placeholder} value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button className="menu-manage-btn" onClick={onManageDishes}>{t.menu.manage}</button>
        </div>
      </header>

      <div className="category-tabs">
        {allCategories.map(c => (
          <button key={c} className={activeCat === c ? "active" : ""} onClick={() => setActiveCat(c)}>
            {catLabels[c] || c}
          </button>
        ))}
      </div>

      <div className="page-scroll" style={{paddingTop:6}}>
        <div className="section-title">
          <h2>{catLabels[activeCat] || activeCat}</h2>
          <span className="dish-count">{filtered.length} {t.menu.dish_count}</span>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state" style={{minHeight:120}}>
            <span className="empty-icon">🍽</span>
            <span>{t.menu.no_result}</span>
          </div>
        ) : (
          <div className="dish-list">
            {filtered.map(d => {
              const inCart = cart.find(i => i.id === d.id);
              return (
                <div className="dish-card" key={d.id} onClick={() => { if (!inCart) onAdd(d); else setCartOpen(true); }}>
                  <DishVisual color={d.color} image={d.image} />
                  <div className="dish-info">
                    <div className="dish-line">
                      <h3>{d.name}</h3>
                      <span className="time">{d.time}</span>
                    </div>
                    <p>{d.desc}</p>
                    <div className="dish-meta">
                      <span className="price">¥{d.price}</span>
                      {inCart ? (
                        <span className="in-cart-badge">{t.menu.in_cart} ×{inCart.qty}</span>
                      ) : (
                        <button className="btn-add" onClick={e => { e.stopPropagation(); onAdd(d); }}>+</button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {count > 0 && <div className="cart-bar clickable" onClick={() => setCartOpen(true)}>
        <div className="cart-bar-info">
          <div className="cart-bar-left">
            <div className="cart-icon">🛒</div>
            <strong>{count} {t.menu.cart_items}</strong>
          </div>
          <span className="cart-total">¥{total}</span>
        </div>
        <button className="btn-order" disabled={count === 0} onClick={(e) => { e.stopPropagation(); onOrder(); }}>{t.menu.place_order}</button>
      </div>}

      {/* Cart Drawer */}
      {cartOpen && (
        <>
          <div className="drawer-overlay" onClick={() => setCartOpen(false)} />
          <div className={`cart-drawer${cartOpen ? " open" : ""}`}>
            <div className="drawer-handle" />
            <div className="drawer-header">
              <h3>{t.menu.cart}</h3>
              <button className="drawer-clear" onClick={() => onClearCart()}>{t.menu.clear}</button>
            </div>
            <div className="drawer-body">
              {cart.map(item => (
                <div className="cart-item" key={item.rowId || item.id}>
                  <div className={`cart-item-visual ${!item.image ? item.color : ""}`}>
                    {item.image && <img className="cart-item-visual" src={item.image} alt="" />}
                  </div>
                  <div className="cart-item-info">
                    <h4>{item.name}</h4>
                    <span className="cart-item-price">¥{item.price}</span>
                  </div>
                  <div className="cart-item-qty">
                    <button className="qty-btn" onClick={() => onUpdateQty(item.rowId, item.qty - 1)} disabled={item.qty <= 1}>−</button>
                    <span>{item.qty}</span>
                    <button className="qty-btn" onClick={() => onUpdateQty(item.rowId, item.qty + 1)}>+</button>
                  </div>
                </div>
              ))}
            </div>
            <div className="drawer-footer">
              <span className="drawer-total">{t.menu.total} <strong>¥{total}</strong></span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
