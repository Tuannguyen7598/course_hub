/**
 * @file src/pages/NotFound.tsx
 * @description Trang lỗi 404 cho mọi đường dẫn không khớp route.
 */
import { useLocation } from "react-router-dom";
import { useEffect } from "react";

/** Trang 404: ghi log đường dẫn sai ra console và hiển thị link về trang chủ. */
const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: Người dùng truy cập đường dẫn không tồn tại:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted">
      <div className="text-center">
        <h1 className="mb-4 text-4xl font-bold">404</h1>
        <p className="mb-4 text-xl text-muted-foreground">Ôi! Trang bạn tìm không tồn tại</p>
        <a href="/" className="text-primary underline hover:text-primary/90">
          Quay về trang chủ
        </a>
      </div>
    </div>
  );
};

export default NotFound;
