import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

/**
 * Cấu hình Vite (build tool frontend).
 * - Dev server chạy cổng 8080, lắng nghe mọi địa chỉ ("::").
 * - Plugin React SWC biên dịch JSX/TSX nhanh; componentTagger chỉ bật ở chế độ development.
 * - Alias "@" → thư mục src (import "@/components/...").
 * Tài liệu: https://vitejs.dev/config/
 */
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
