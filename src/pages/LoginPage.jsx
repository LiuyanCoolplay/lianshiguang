import { useState, useEffect } from "react";
import {
  verifyInviteCode, setSetting, getSetting, getRoomCode,
  createRoomCode, joinRoomCode,
} from "../db.js";

export default function LoginPage({ role, setRole, onLogin, t, showToast }) {
  const [nickname, setNickname] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);
  const [newCode, setNewCode] = useState("");

  useEffect(() => {
    (async () => {
      const name = await getSetting("nickname");
      if (name) setNickname(name);
      const code = await getRoomCode();
      if (code) setInviteCode(code);
    })();
  }, []);

  const handleEnter = async () => {
    setError("");
    if (!nickname.trim()) { setError(t.login.error_empty_nickname); return; }
    if (!inviteCode.trim()) { setError(t.login.error_empty_code); return; }
    const valid = await verifyInviteCode(inviteCode);
    if (!valid) { setError(t.login.error_invalid_code); return; }
    const joined = await joinRoomCode(inviteCode);
    if (!joined) { setError(t.login.error_invalid_code); return; }
    const code = inviteCode.trim().toUpperCase();
    await setSetting("nickname", nickname.trim());
    onLogin(nickname.trim(), code);
  };

  const handleCreateRoom = async () => {
    const code = await createRoomCode();
    setNewCode(code);
  };

  return (
    <div className="page-body">
      <div className="page-scroll login-scroll">
        <div className="login-hero">
          <div className="login-icon">💄</div>
          <h2>{t.app_name}</h2>
          <p>{t.tagline}</p>
        </div>

        {creating ? (
          newCode ? (
            <div className="login-card">
              <div style={{textAlign:"center", marginBottom:16}}>
                <span style={{fontSize:42}}>🎀</span>
                <h3 style={{fontWeight:800, marginTop:8, marginBottom:4}}>{t.login.created_title}</h3>
                <p style={{color:"var(--muted)", fontSize:13}}>{t.login.created_desc}</p>
              </div>
              <div className="code-display" onClick={async () => {
                try { await navigator.clipboard.writeText(newCode); showToast(t.profile.copied); } catch(e) {}
              }}>
                <strong>{newCode}</strong>
                <span className="code-hint">{t.login.copy_hint}</span>
              </div>
              <button className="btn-login" onClick={() => { setCreating(false); setInviteCode(newCode); }} style={{marginTop:16}}>
                {t.login.back_input}
              </button>
            </div>
          ) : (
            <div className="login-card">
              <h3 style={{textAlign:"center", fontWeight:800, marginBottom:6}}>{t.login.create_title}</h3>
              <p style={{textAlign:"center", color:"var(--muted)", fontSize:13, marginBottom:16}}>{t.login.create_desc}</p>
              <button className="btn-login" onClick={handleCreateRoom}>{t.login.create_code}</button>
              <p style={{textAlign:"center", marginTop:12, fontSize:13}}>
                <button className="section-more" onClick={() => setCreating(false)}>{t.login.back_have}</button>
              </p>
            </div>
          )
        ) : (
          <div className="login-card">
            <div className="login-field-group">
              <label className="login-label">{t.login.nickname}</label>
              <div className="login-field">
                <span className="login-field-icon">🙁</span>
                <input placeholder={t.login.nickname_placeholder} value={nickname} onChange={e => { setNickname(e.target.value); setError(""); }} />
              </div>
            </div>
            <div className="login-field-group">
              <label className="login-label">{t.login.invite_code}</label>
              <div className="login-field">
                <span className="login-field-icon">🔽</span>
                <input placeholder={t.login.invite_placeholder} value={inviteCode} onChange={e => { setInviteCode(e.target.value); setError(""); }} />
              </div>
            </div>
            {error && <div className="login-error">{error}</div>}

            <div className="login-divider"><span>{t.login.role_select}</span></div>
            <div className="role-cards">
              <div className={`role-card ${role === "customer" ? "active" : ""}`} onClick={() => setRole("customer")}>
                <span className="role-card-icon">🍔</span><strong>{t.login.role_customer}</strong><small>{t.login.role_customer_desc}</small>
              </div>
              <div className={`role-card ${role === "chef" ? "active" : ""}`} onClick={() => setRole("chef")}>
                <span className="role-card-icon">👨‍🍳</span><strong>{t.login.role_chef}</strong><small>{t.login.role_chef_desc}</small>
              </div>
            </div>
            <button className="btn-login" onClick={handleEnter}>{t.login.enter}</button>
            <p className="login-note">
              {t.login.first_use} <button className="section-more" onClick={() => setCreating(true)}>{t.login.create_first}</button>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
