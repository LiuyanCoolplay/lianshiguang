const tabs = [
  { key: "menu", label: "菜单", icon: "🍔" },
  { key: "order", label: "订单", icon: "📝" },
  { key: "bill", label: "账单", icon: "💸" },
  { key: "me", label: "我的", icon: "🙁" },
];

export default function TabBar({ activeTab, setActiveTab, t }) {
  return (
    <nav className="tab-bar">
      {tabs.map(tab => (
        <button key={tab.key} className={activeTab === tab.key ? "active" : ""} onClick={() => setActiveTab(tab.key)}>
          <span className="tab-icon">{tab.icon}</span>
          {t.tabs[tab.key]}
        </button>
      ))}
    </nav>
  );
}
