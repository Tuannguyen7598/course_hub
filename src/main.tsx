/**
 * @file src/main.tsx
 * @description Điểm khởi chạy frontend: gắn component gốc <App /> vào thẻ #root trong index.html
 * và nạp CSS toàn cục (Tailwind + biến màu theme).
 */
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);
