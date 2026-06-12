import { useState } from "react";

export default function BillPage({ activeOrder, bills, onSettle, t }) {
  const [showHistory, setShowHistory] = useState(false);
  const [split, setSplit] = useState(null);
  const [note, setNote] = useState("");

  return (
    <div className="page-body">
      <header className="page-header compact">
        <div className="nav-row">
          <span className="label">{t.bill.title}</span>
          <div style={{display:"flex", gap:4}}>
            <button className={`nav-seg${!showHistory ? " active" : ""}`} onClick={() => setShowHistory(false)}>{t.bill.current}</button>
            <button className={`nav-seg${showHistory ? " active" : ""}`} onClick={() => setShowHistory(true)}>{t.bill.history}</button>
          </div>
        </div>
      </header>
      <div className="page-scroll">
        {showHistory ? (
          bills.length === 0 ? (
            <div className="empty-state" style={{minHeight:120}}>
              <span className="empty-icon" style={{fontSize:32}}>💸</span>
              <span>{t.bill.no_bill}</span>
            </div>
          ) : (
            bills.map((b, i) => (
              <div className="card" key={b.rowId || i}>
                <div className="card-head">
                  <span className="muted">{t.bill.history_date}: {b.createdAt ? new Date(b.createdAt).toLocaleString() : "-"}</span>
                  <span className="bill-history-amount">¥{b.total}</span>
                </div>
                <p>{b.splitType === "aa" ? t.bill.aa : t.bill.treat}</p>
                {b.note && <p style={{marginTop:8, fontStyle:"italic"}}>📝 {b.note}</p>}
              </div>
            ))
          )
        ) : (
          <>
            {activeOrder && (activeOrder.status === "cooking" || activeOrder.status === "done") ? (
              <>
                <div className="bill-card">
                  <span className="muted">{t.bill.this_meal}</span>
                  <span className="amount">¥{activeOrder.totalAmount}</span>
                  <div className="bill-options">
                    <button className={split === "aa" ? "selected" : ""} onClick={() => setSplit("aa")}>
                      {t.bill.aa} ¥{(activeOrder.totalAmount / 2).toFixed(0)}
                    </button>
                    <button className={split === "treat" ? "selected" : ""} onClick={() => setSplit("treat")}>
                      {t.bill.treat} ¥{activeOrder.totalAmount}
                    </button>
                  </div>
                </div>
                <div className="card memory-card">
                  <p style={{color:"var(--muted)", fontSize:12, marginBottom:8}}>
                    {t.bill.virtual_pay} · {t.bill.virtual_pay_desc}
                  </p>
                  <p style={{color:"var(--muted)", fontSize:12, marginBottom:12}}>
                    {t.bill.virtual_note}
                  </p>
                  <div style={{marginBottom:12}}>
                    <strong>{t.bill.diary}</strong>
                  </div>
                  <textarea value={note} onChange={e => setNote(e.target.value)} placeholder={t.bill.diary_placeholder} />
                </div>
                <button className="btn-primary full" style={{marginTop:4}} disabled={!split}
                  onClick={() => { onSettle(split, note); setSplit(null); setNote(""); }}>
                  {t.bill.settle}
                </button>
              </>
            ) : (
              <div className="empty-state" style={{minHeight:200, borderRadius:20, marginTop:20}}>
                <span className="empty-icon" style={{fontSize:48}}>💸</span>
                <span style={{fontSize:16, fontWeight:600, marginTop:8}}>{t.bill.no_current}</span>
                <span style={{fontSize:13, marginTop:2}}>{t.bill.no_current_desc}</span>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
