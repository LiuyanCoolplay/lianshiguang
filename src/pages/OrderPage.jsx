export default function OrderPage({ activeOrder, role, urgeLeft, setUrgeLeft, onChefAction, t }) {
  if (!activeOrder) {
    return (
      <div className="page-body">
        <header className="page-header compact">
          <div className="nav-row">
            <span className="label">{t.order.title}</span>
          </div>
        </header>
        <div className="page-scroll">
          <div className="empty-state" style={{minHeight:200}}>
            <span className="empty-icon" style={{fontSize:48}}>📝</span>
            <span style={{fontSize:16, fontWeight:600, marginTop:8}}>{t.order.no_order}</span>
            <span style={{fontSize:13, marginTop:2}}>{t.order.go_menu}</span>
          </div>
        </div>
      </div>
    );
  }

  const isActive = activeOrder.status === "waiting" || activeOrder.status === "cooking";
  const step = activeOrder.status === "waiting" ? 0 : activeOrder.status === "cooking" ? 1 : 2;
  const statusLabel = t.order.status[activeOrder.status] || activeOrder.status;

  return (
    <div className="page-body">
      <header className="page-header compact">
        <div className="nav-row">
          <div className="nav-left">
            <span className="label">{t.order.title}</span>
          </div>
          <div className="nav-right">
            <span className={`status-badge ${activeOrder.status}`}>{statusLabel}</span>
          </div>
        </div>
      </header>
      <div className="page-scroll">
        <div className="card">
          <div className="progress-steps">
            <div className={step >= 0 ? "on" : ""}>
              <div className="bar" />
              <span className="label">{t.order.status.waiting}</span>
            </div>
            <div className={step >= 1 ? "on" : ""}>
              <div className="bar" />
              <span className="label">{t.order.status.cooking}</span>
            </div>
            <div className={step >= 2 ? "on" : ""}>
              <div className="bar" />
              <span className="label">{t.order.status.done}</span>
            </div>
          </div>
          <p style={{color:"var(--muted)", fontSize:14, textAlign:"center"}}>
            {activeOrder.status === "waiting" && t.order.progress.waiting}
            {activeOrder.status === "cooking" && t.order.progress.cooking}
            {activeOrder.status === "done" && t.order.progress.done}
          </p>
          <p style={{color:"var(--muted)", fontSize:13, textAlign:"center", marginTop:4}}>
            {activeOrder.status === "waiting" && t.order.progress.waiting_desc}
            {activeOrder.status === "cooking" && t.order.progress.cooking_desc}
            {activeOrder.status === "done" && t.order.progress.done_desc}
          </p>
        </div>

        <div className="card">
          <div className="card-head">
            <div>
              <span className="muted">{t.order.order_detail}</span>
            </div>
          </div>
          <ul className="order-list">
            {activeOrder.items?.map((item, idx) => (
              <li key={idx}>
                <span>{item.name} ×{item.qty}</span>
                <b>¥{item.price * item.qty}</b>
              </li>
            ))}
          </ul>
          <div className="order-total-row">
            <span>{t.menu.total}</span>
            <strong>¥{activeOrder.totalAmount}</strong>
          </div>
        </div>

        {role === "chef" && isActive && (
          <div className="card">
            <div className="card-head">
              <strong>{t.order.order_desk}</strong>
            </div>
            <div className="action-grid">
              {activeOrder.status === "waiting" && (
                <>
                  <button className="primary" onClick={() => onChefAction("accept")}>{t.order.accept}</button>
                  <button className="danger" onClick={() => onChefAction("reject")}>{t.order.reject}</button>
                </>
              )}
              {activeOrder.status === "cooking" && (
                <button className="success" onClick={() => onChefAction("complete")}>{t.order.complete}</button>
              )}
            </div>
          </div>
        )}

        {role === "customer" && isActive && (
          <div className="card">
            <div className="card-head">
              <strong>{t.order.urge}</strong>
            </div>
            <div className="action-grid">
              <button
                className={`${urgeLeft > 0 ? "outline" : "danger"}`}
                disabled={urgeLeft <= 0}
                onClick={() => { if (urgeLeft > 0) setUrgeLeft(prev => prev - 1); }}
              >
                {t.order.urge} ({urgeLeft}{t.order.urge_left})
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
