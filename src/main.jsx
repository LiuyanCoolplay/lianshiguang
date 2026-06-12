import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./styles.css";

const root = createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// 等待 React 挂载并渲染首帧后，隐藏启动过渡画面
requestAnimationFrame(() => {
  requestAnimationFrame(() => {
    window.hideSplash?.();
  });
});
