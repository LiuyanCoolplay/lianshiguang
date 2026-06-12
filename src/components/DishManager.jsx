import { useState, useRef, useEffect } from "react";

const categories = ["推荐", "热菜", "主食", "凉菜", "甜点", "饮品"];
const colors = ["pink", "blue", "yellow", "rose", "green", "purple"];

export default function DishManager({ dishes, onClose, onSave, onDelete, t, customCats, onAddCategory }) {
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("热菜");
  const [price, setPrice] = useState("");
  const [time, setTime] = useState("");
  const [desc, setDesc] = useState("");
  const [color, setColor] = useState("pink");
  const [tag, setTag] = useState("");
  const [image, setImage] = useState(null);
  const [confirmDel, setConfirmDel] = useState(null);
  const fileRef = useRef(null);
  const [catAddOpen, setCatAddOpen] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [catDropdownOpen, setCatDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setCatDropdownOpen(false);
      }
    };
    if (catDropdownOpen) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [catDropdownOpen]);

  const handleSelectCat = (val) => {
    if (val === "__add__") {
      setCatAddOpen(true);
      setCatDropdownOpen(false);
      return;
    }
    setCategory(val);
    setCatDropdownOpen(false);
  };

  const startEdit = (d) => {
    setEditing(d.id); setName(d.name); setCategory(d.category);
    setPrice(String(d.price)); setTime(d.time); setDesc(d.desc);
    setColor(d.color); setTag(d.tag || ""); setImage(d.image || null);
  };
  const resetForm = () => {
    setEditing(null); setName(""); setCategory("热菜"); setPrice("");
    setTime(""); setDesc(""); setColor("pink"); setTag(""); setImage(null);
  };
  const handleSave = () => {
    if (!name.trim() || !price || !time.trim() || !desc.trim()) return;
    const data = { name: name.trim(), category, price: Number(price), time: time.trim(), desc: desc.trim(), color, tag: tag.trim(), image };
    onSave(editing, data);
    resetForm();
  };
  const handleDelete = (id) => { setConfirmDel(id); if (editing === id) resetForm(); };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setImage(reader.result);
    reader.readAsDataURL(file);
  };

  return (
    <div className="modal-wrap">
      <div className="modal-overlay" onClick={onClose} />
      <div className="modal-sheet">
        <div className="modal-handle" />
        <div className="modal-head">
          <h3>{t.dish_manager.title}</h3>
          <button className="modal-close" onClick={onClose}>{t.dish_manager.done}</button>
        </div>
        <div className="modal-body">
          <div className="modal-form">
            <div className="form-row">
              <div className="form-group flex-2">
                <label>{t.dish_manager.name}</label>
                <input value={name} onChange={e => setName(e.target.value)} placeholder={t.dish_manager.name_placeholder} />
              </div>
              <div className="form-group flex-1" ref={dropdownRef}>
                <label>{t.dish_manager.category}</label>
                <div className={`cat-trigger ${catDropdownOpen ? "open" : ""}`} onClick={() => setCatDropdownOpen(!catDropdownOpen)}>
                  <span>{category || t.dish_manager.category}</span>
                  <svg className="cat-chevron" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M6 9l6 6 6-6"/></svg>
                </div>
                {catDropdownOpen && (
                  <div className="cat-dropdown">
                    {categories.filter(c => c !== "推荐").map(c => (
                      <div key={c} className={`cat-option ${category === c ? "active" : ""}`} onClick={() => handleSelectCat(c)}>
                        <span>{c}</span>
                        {category === c && <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="var(--blue)" strokeWidth="3"><path d="M20 6L9 17l-5-5"/></svg>}
                      </div>
                    ))}
                    {customCats.length > 0 && <div className="cat-divider" />}
                    {customCats.map(c => (
                      <div key={c} className={`cat-option ${category === c ? "active" : ""}`} onClick={() => handleSelectCat(c)}>
                        <span>{c}</span>
                        {category === c && <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="var(--blue)" strokeWidth="3"><path d="M20 6L9 17l-5-5"/></svg>}
                      </div>
                    ))}
                    <div className="cat-divider" />
                    <div className="cat-option add" onClick={() => handleSelectCat("__add__")}>
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="var(--blue)" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/></svg>
                      <span>{t.dish_manager.add_category}</span>
                    </div>
                  </div>
                )}
              </div>

              {catAddOpen && (
                <div className="modal-wrap">
                  <div className="modal-overlay" onClick={() => { setCatAddOpen(false); setNewCatName(""); }} />
                  <div className="modal-sheet" style={{maxHeight:"40vh"}}>
                    <div className="modal-handle" />
                    <div className="modal-head">
                      <h3>{t.dish_manager.new_category}</h3>
                      <button className="modal-close" onClick={() => { setCatAddOpen(false); setNewCatName(""); }}>{t.dish_manager.cancel}</button>
                    </div>
                    <div className="modal-body">
                      <input
                        className="cat-input"
                        placeholder={t.dish_manager.new_category_placeholder}
                        value={newCatName}
                        onChange={e => setNewCatName(e.target.value)}
                        autoFocus
                        onKeyDown={e => { if (e.key === "Enter" && newCatName.trim()) { onAddCategory(newCatName.trim()); setNewCatName(""); setCatAddOpen(false); }}}
                      />
                      <button className="btn-save-dish" style={{marginTop:16}} disabled={!newCatName.trim()} onClick={() => {
                        if (newCatName.trim()) { onAddCategory(newCatName.trim()); setNewCatName(""); setCatAddOpen(false); }
                      }}>{t.dish_manager.add}</button>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="form-row">
              <div className="form-group flex-1">
                <label>{t.dish_manager.price}</label>
                <input type="number" value={price} onChange={e => setPrice(e.target.value)} placeholder={t.dish_manager.price_placeholder} />
              </div>
              <div className="form-group flex-1">
                <label>{t.dish_manager.time}</label>
                <input value={time} onChange={e => setTime(e.target.value)} placeholder={t.dish_manager.time_placeholder} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group flex-1">
                <label>{t.dish_manager.image}</label>
                <input type="file" accept="image/*" ref={fileRef} onChange={handleImageUpload} className="img-input" />
                <div className="img-preview" onClick={() => fileRef.current?.click()}>
                  {image ? (
                    <img src={image} alt="" />
                  ) : (
                    <span className="img-placeholder">
                      <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="var(--muted)" strokeWidth="1.5">
                        <rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>
                      </svg>
                      <span>{t.dish_manager.upload_click}</span>
                    </span>
                  )}
                </div>
              </div>
              <div className="form-group flex-1">
                <label>{t.dish_manager.color}</label>
                <select value={color} onChange={e => setColor(e.target.value)}>
                  {colors.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>{t.dish_manager.desc}</label>
              <input value={desc} onChange={e => setDesc(e.target.value)} placeholder={t.dish_manager.desc_placeholder} />
            </div>
            <div className="form-group">
              <label>{t.dish_manager.tag}</label>
              <input value={tag} onChange={e => setTag(e.target.value)} placeholder={t.dish_manager.tag_placeholder} />
            </div>
            <button className="btn-save-dish" onClick={handleSave}>
              {editing ? t.dish_manager.save : t.dish_manager.add}
            </button>
          </div>

          <div className="modal-divider"><span>{t.dish_manager.existing} ({dishes.length})</span></div>
          <div className="dish-admin-list">
            {dishes.map(d => (
              <div className={`dish-admin-item ${editing === d.id ? "editing" : ""}`} key={d.id} onClick={() => startEdit(d)}>
                {d.image ? (
                  <img className="dish-admin-thumb" src={d.image} alt="" />
                ) : (
                  <div className={`dish-color-dot ${d.color}`} />
                )}
                <div className="dish-admin-info">
                  <strong>{d.name}</strong>
                  <span>{d.category} · ¥{d.price} · {d.time}</span>
                </div>
                <button className="dish-del-btn" onClick={(e) => { e.stopPropagation(); handleDelete(d.id); }}>
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
        {confirmDel && (
          <div className="confirm-overlay" onClick={() => setConfirmDel(null)}>
            <div className="confirm-dialog" onClick={e => e.stopPropagation()}>
              <span className="confirm-icon">⚠</span>
              <h4>{t.dish_manager.confirm_delete}</h4>
              <p>{t.dish_manager.delete_warn}</p>
              <div className="confirm-actions">
                <button className="confirm-cancel" onClick={() => setConfirmDel(null)}>{t.dish_manager.cancel}</button>
                <button className="confirm-del" onClick={() => { onDelete(confirmDel); setConfirmDel(null); }}>{t.dish_manager.delete}</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
