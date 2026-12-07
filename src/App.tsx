/**
 * @file src/App.tsx
 * @description Component gốc của frontend: khai báo các Provider dùng chung và bảng định tuyến.
 *
 * Thứ tự Provider (ngoài → trong):
 *  - QueryClientProvider : TanStack Query (cache truy vấn, sẵn sàng mở rộng).
 *  - AppProvider         : state nghiệp vụ toàn cục + hàm gọi API (src/contexts/AppContext.tsx).
 *  - TooltipProvider     : tooltip của shadcn-ui.
 *  - Toaster / Sonner    : hiển thị thông báo toast.
 *
 * Định tuyến (React Router):
 *  - "/"            → Home          (danh sách + tìm kiếm/lọc khóa học)
 *  - "/course/:id"  → CourseDetail  (chi tiết, đánh giá, đăng ký)
 *  - "/admin"       → Admin         (quản trị khóa học, giảng viên, đánh giá)
 *  - "*"            → NotFound      (404)
 */
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppProvider } from "./contexts/AppContext";
import Home from "./pages/Home";
import CourseDetail from "./pages/CourseDetail";
import Admin from "./pages/Admin";
import NotFound from "./pages/NotFound";

/** Client TanStack Query dùng chung toàn ứng dụng. */
const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AppProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/course/:id" element={<CourseDetail />} />
            <Route path="/admin" element={<Admin />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AppProvider>
  </QueryClientProvider>
);

export default App;
