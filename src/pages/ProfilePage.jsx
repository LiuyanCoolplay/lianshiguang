import { useState } from "react";
import { languages } from "../i18n/index.js";

export default function ProfilePage({ role, setRole, orderCount, billCount, totalSpent, inviteCode, onRegenerateCode, onOpenDishManager, onLogout, t, lang, onSetLang, themeOverride, onSetTheme, showToast }) {
  const [langOpen, setLangOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);

  const themeLabel = themeOverride === "light" ? t.profile.theme_light : themeOverride === "dark" ? t.profile.theme_dark : t.profile.theme_auto;

  return (
    <div className="page-body">
      <header className="page-header compact">
        <div className="nav-row">
          <span className="label">{t.profile.title}</span>
        </div>
      </header>
      <div className="page-scroll">
        <div className="me-hero">
          <div className="me-avatar">恋</div>
          <div className="me-hero-info">
            <h2>{t.app_name}</h2>
            <span className="me-invite">{t.profile.invite_code} {inviteCode || "----"}</span>
          </div>
          <span className="me-chevron">›</span>
        </div>
        <div className="me-stats">
          <div className="stat-item">
            <span className="stat-num">{orderCount}</span>
            <span className="stat-label">{t.profile.accumulated_orders}</span>
          </div>
          <div className="stat-divider" />
          <div className="stat-item">
            <span className="stat-num">{billCount}</span>
            <span className="stat-label">{t.profile.accumulated_meals}</span>
          </div>
          <div className="stat-divider" />
          <div className="stat-item">
            <span className="stat-num">¥{totalSpent}</span>
            <span className="stat-label">{t.profile.total_spent}</span>
          </div>
        </div>
        <div className="section-header">{t.profile.current_role}</div>
        <div className="ios-list">
          <div className="ios-list-item">
            <span className="ios-list-icon">🔧</span>
            <span className="ios-list-text">{t.profile.current_identity}</span>
            <span className="ios-list-val">{role === "customer" ? t.login.role_customer : t.login.role_chef}</span>
          </div>
        </div>
        <div className="role-cards" style={{marginBottom:20}}>
          <div className={`role-card ${role === "customer" ? "active" : ""}`} onClick={() => setRole("customer")}>
            <span className="role-card-icon">🍔</span><strong>{t.login.role_customer}</strong><small>{t.login.role_customer_desc}</small>
          </div>
          <div className={`role-card ${role === "chef" ? "active" : ""}`} onClick={() => setRole("chef")}>
            <span className="role-card-icon">👨‍🍳</span><strong>{t.login.role_chef}</strong><small>{t.login.role_chef_desc}</small>
          </div>
        </div>
        <div className="section-header">{t.profile.general}</div>
        <div className="ios-list">
          <div className="ios-list-item" onClick={onOpenDishManager}>
            <span className="ios-list-icon">📝</span>
            <span className="ios-list-text">{t.profile.menu_manage}</span>
            <span className="ios-list-val">{t.profile.menu_manage_desc} ›</span>
          </div>
          <div className="ios-list-item">
            <span className="ios-list-icon">🔔</span>
            <span className="ios-list-text">{t.profile.notifications}</span>
            <span className="ios-list-val">{t.profile.on} ›</span>
          </div>
          <div className="ios-list-item" onClick={() => setThemeOpen(true)}>
            <span className="ios-list-icon">{themeOverride === "dark" ? "🌙" : "☀️"}</span>
            <span className="ios-list-text">{t.profile.theme}</span>
            <span className="ios-list-val">{themeLabel} ›</span>
          </div>
        </div>
        <div className="section-header">{t.profile.other}</div>
        <div className="ios-list">
          <div className="ios-list-item" onClick={() => setLangOpen(true)}>
            <span className="ios-list-icon">🌐</span>
            <span className="ios-list-text">{t.profile.language}</span>
            <span className="ios-list-val">{languages.find(l => l.code === lang)?.name || "中文"} ›</span>
          </div>
          <div className="ios-list-item" onClick={async () => {
            if (inviteCode) {
              try { await navigator.clipboard.writeText(inviteCode); showToast(t.profile.copied); } catch(e) {}
            }
          }}>
            <span className="ios-list-icon">🔗</span>
            <span className="ios-list-text">{t.profile.copy_invite}</span>
            <span className="ios-list-val">{inviteCode || "----"} ›</span>
          </div>
          <div className="ios-list-item" onClick={onRegenerateCode}>
            <span className="ios-list-icon">🔄</span>
            <span className="ios-list-text">{t.profile.regenerate}</span>
            <span className="ios-list-val">›</span>
          </div>
          <div className="ios-list-item">
            <span className="ios-list-icon">💡</span>
            <span className="ios-list-text">{t.profile.help}</span>
            <span className="ios-list-val">›</span>
          </div>
        </div>
        <div className="section-header">{t.profile.account}</div>
        <div className="ios-list">
          <div className="ios-list-item logout-item" onClick={onLogout}>
            <span className="ios-list-icon">🚪</span>
            <span className="ios-list-text" style={{color: "#ff3b30"}}>{t.profile.logout}</span>
            <span className="ios-list-val">›</span>
          </div>
        </div>
      </div>

      {langOpen && (
        <div className="modal-wrap">
          <div className="modal-overlay" onClick={() => setLangOpen(false)} />
          <div className="modal-sheet" style={{maxHeight:"60vh"}}>
            <div className="modal-handle" />
            <div className="modal-head">
              <h3>{t.profile.language}</h3>
              <button className="modal-close" onClick={() => setLangOpen(false)}>{t.dish_manager.done}</button>
            </div>
            <div className="modal-body" style={{paddingBottom:24}}>
              <div className="ios-list">
                {languages.map(l => (
                  <div key={l.code} className={`ios-list-item ${lang === l.code ? "selected-lang" : ""}`} onClick={() => { onSetLang(l.code); setLangOpen(false); }}>
                    <span className="ios-list-text">{l.nativeName}</span>
                    <span className="ios-list-val">{l.name} {lang === l.code ? "✓" : ""}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {themeOpen && (
        <div className="modal-wrap">
          <div className="modal-overlay" onClick={() => setThemeOpen(false)} />
          <div className="modal-sheet" style={{maxHeight:"40vh"}}>
            <div className="modal-handle" />
            <div className="modal-head">
              <h3>{t.profile.theme}</h3>
              <button className="modal-close" onClick={() => setThemeOpen(false)}>{t.dish_manager.cancel}</button>
            </div>
            <div className="modal-body" style={{paddingBottom:24}}>
              <div className="ios-list">
                <div className={`ios-list-item ${themeOverride === "auto" ? "selected-lang" : ""}`} onClick={() => { onSetTheme("auto"); setThemeOpen(false); }}>
                  <span className="ios-list-icon">🔄</span>
                  <span className="ios-list-text">{t.profile.theme_auto_text}</span>
                  <span className="ios-list-val">{themeOverride === "auto" ? "✓" : ""}</span>
                </div>
                <div className={`ios-list-item ${themeOverride === "light" ? "selected-lang" : ""}`} onClick={() => { onSetTheme("light"); setThemeOpen(false); }}>
                  <span className="ios-list-icon">☀️</span>
                  <span className="ios-list-text">{t.profile.theme_light}</span>
                  <span className="ios-list-val">{themeOverride === "light" ? "✓" : ""}</span>
                </div>
                <div className={`ios-list-item ${themeOverride === "dark" ? "selected-lang" : ""}`} onClick={() => { onSetTheme("dark"); setThemeOpen(false); }}>
                  <span className="ios-list-icon">🌙</span>
                  <span className="ios-list-text">{t.profile.theme_dark}</span>
                  <span className="ios-list-val">{themeOverride === "dark" ? "✓" : ""}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
