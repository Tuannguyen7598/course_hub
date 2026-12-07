# CourseHub – Your Learning Hub

Ứng dụng CourseHub gồm frontend React (Vite + shadcn-ui) và backend REST API (Express + Prisma + MySQL). Tài liệu này hướng dẫn toàn bộ quy trình cài đặt, cấu hình môi trường, migrate/seed database và chạy dự án ở chế độ phát triển cũng như build production.

---

## 0. Chạy nhanh bằng Docker Compose
```bash
docker compose up --build -d
```
Lệnh trên tự động: khởi động MySQL → chạy `prisma migrate deploy` → seed dữ liệu mẫu (chỉ khi DB trống) → chạy API → build & serve frontend.

| Thành phần | URL |
|---|---|
| Frontend | http://localhost:8080 |
| API | http://localhost:4000 (health: `/health`) |
| MySQL | `localhost:3307` (user `coursehub_user` / `coursehub_password`) |

- Seed lại từ đầu: `FORCE_SEED=true docker compose run --rm migrate`
- Dừng: `docker compose down` (thêm `-v` để xóa luôn dữ liệu MySQL)
- Đổi port/mật khẩu qua biến môi trường: `WEB_PORT`, `API_PORT`, `DB_PORT`, `MYSQL_PASSWORD`, `MYSQL_ROOT_PASSWORD`, `VITE_API_URL`

---

## 1. Yêu cầu hệ thống
- **Node.js** >= 18 (khuyến nghị cài qua [nvm](https://github.com/nvm-sh/nvm))
- **npm** >= 9
- **MySQL** 8.x hoặc dịch vụ tương thích (PlanetScale, Supabase, TiDB…)
- Quyền tạo database mới (ví dụ `coursehub`)

---

## 2. Cài đặt dependencies
```bash
npm install
```

---

## 3. Cấu hình môi trường
1. Sao chép file mẫu:
   ```bash
   cp .env.example .env
   ```
2. Chỉnh sửa `.env`:
   - `DATABASE_URL`: chuỗi kết nối MySQL ví dụ `mysql://user:password@localhost:3306/coursehub`
   - `PORT`: cổng API backend (mặc định `4000`)
   - `VITE_API_URL`: URL mà frontend gọi API (thường trùng `http://localhost:4000`)

### 3.1. Tạo database MySQL từ đầu
Nếu bạn vừa cài MySQL và chưa có database cho CourseHub, làm theo các bước sau:

```bash
# 1. Đăng nhập MySQL bằng root hoặc user có quyền CREATE DATABASE
mysql -u root -p

# 2. Tạo database (tên tùy ý, ví dụ coursehub)
CREATE DATABASE prisma_migrate_shadow_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

# 3. Tạo user riêng (khuyến nghị) và cấp quyền
CREATE USER 'coursehub_user'@'localhost' IDENTIFIED BY 'yourStrongPassword';
GRANT ALL PRIVILEGES ON coursehub.* TO 'coursehub_user'@'localhost';
FLUSH PRIVILEGES;

# 4. Thoát MySQL
EXIT;
```

Chuỗi kết nối tương ứng:
```
DATABASE_URL="mysql://coursehub_user:yourStrongPassword@localhost:3306/coursehub"
```

> Nếu dùng dịch vụ cloud (PlanetScale, Supabase, TiDB…), chỉ cần lấy connection string do nhà cung cấp cung cấp và dán vào `DATABASE_URL`.

---

## 4. Thiết lập database với Prisma
```bash
# Tạo Prisma Client
npm run prisma:generate

# Tạo migration đầu tiên (đặt tên tùy ý)
npm run prisma:migrate -- --name init

# Seed dữ liệu mẫu (courses, instructors, reviews…)
npm run prisma:seed
```

> Lưu ý: lệnh `migrate` sẽ tạo file migration trong `prisma/migrations`. Chỉ chạy lại `--name init` lần đầu; các lần sau đặt tên khác để ghi nhận thay đổi schema.

---

## 5. Chạy dự án ở chế độ phát triển
Mở **hai terminal**:

Terminal 1 – API server (Express + Prisma):
```bash
npm run server:dev
```

Terminal 2 – Frontend Vite:
```bash
npm run dev
```

- Backend chạy ở `http://localhost:4000` (hoặc `PORT` tùy chỉnh).
- Frontend chạy ở `http://localhost:5173` và gọi API qua `VITE_API_URL`.

---

## 6. Build production
```bash
npm run build        # build frontend (output trong dist/)
```

Để chạy thử bản build:
```bash
npm run preview      # phục vụ dist/ bằng Vite preview
```

Deploy backend Express riêng (Ví dụ: PM2, Docker, Railway…) và cấu hình biến `VITE_API_URL` tương ứng trước khi build frontend.

---

## 7. Các script hữu ích
| Lệnh | Mô tả |
| --- | --- |
| `npm run dev` | Chạy Vite dev server |
| `npm run build` | Build frontend production |
| `npm run preview` | Chạy bản build để kiểm thử |
| `npm run lint` | Kiểm tra lint toàn dự án |
| `npm run typecheck` | Kiểm tra kiểu TypeScript cho frontend + backend |
| `npm run server` | Chạy API ở chế độ thường |
| `npm run server:dev` | Chạy API kèm watch reload (tsx watch) |
| `npm run prisma:generate` | Tạo Prisma Client |
| `npm run prisma:migrate -- --name <tên>` | Tạo migration mới |
| `npm run prisma:seed` | Seed dữ liệu mẫu |

---

## 8. Cấu trúc chính
```
.
├─ prisma/
│  ├─ schema.prisma        # Lược đồ CSDL (5 bảng + 2 enum)
│  ├─ migrations/          # Migration SQL sinh bởi Prisma
│  └─ seed.ts              # Nạp dữ liệu mẫu
├─ server/                 # Express REST API
│  ├─ index.ts             # Khởi tạo app, middleware, gắn router, graceful shutdown
│  ├─ lib/
│  │  ├─ prisma.ts         # PrismaClient singleton (Data Access)
│  │  ├─ mappers.ts        # Chuyển entity DB → DTO JSON
│  │  └─ http.ts           # Validation + middleware xử lý lỗi tập trung
│  └─ routes/              # bootstrap, courses, instructors, reviews, enrollments
├─ src/
│  ├─ contexts/AppContext.tsx  # State toàn cục + hàm nghiệp vụ
│  ├─ lib/api.ts               # API client (fetch)
│  ├─ lib/mockData.ts          # Kiểu dữ liệu + dữ liệu mẫu
│  ├─ components/              # ReviewForm, ReviewList, RatingSummary, SimilarCourses, admin/*
│  └─ pages/                   # Home, CourseDetail, Admin, NotFound
├─ docker/ , Dockerfile, docker-compose.yml   # Triển khai bằng Docker
└─ package.json
```

## 9. Troubleshooting nhanh
- **Không kết nối DB**: kiểm tra `DATABASE_URL`, quyền user MySQL, firewall.
- **Frontend báo lỗi CORS**: chắc chắn API đang chạy và `VITE_API_URL` trỏ đúng host + port.
- **Prisma cảnh báo config**: bản Prisma 6 khuyến nghị dùng `prisma.config.ts`; có thể thêm file này khi cần.
- **Seed thất bại**: đảm bảo database trống hoặc xóa dữ liệu cũ trước khi seed (`prisma db push --force-reset` nếu cần).

---

Giờ bạn đã sẵn sàng phát triển CourseHub với stack hiện tại (React + Express + Prisma + MySQL). Chúc bạn học tốt! 🎓✨
