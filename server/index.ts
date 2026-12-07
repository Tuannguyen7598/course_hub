/**
 * @file server/index.ts
 * @description Điểm khởi chạy (entry point) của CourseHub REST API.
 *
 * Kiến trúc backend theo lớp:
 *   index.ts (khởi tạo app, middleware, gắn router)
 *     └─ routes/*.ts     (Controller: nhận request, validate, gọi Prisma, trả JSON)
 *          ├─ lib/http.ts    (validation + xử lý lỗi tập trung)
 *          ├─ lib/mappers.ts (chuyển entity DB → DTO public)
 *          └─ lib/prisma.ts  (Data Access: PrismaClient → MySQL)
 *
 * Chạy: `npm run server` (hoặc `npm run server:dev` để tự reload khi sửa code).
 * Biến môi trường: PORT (mặc định 4000), DATABASE_URL, CORS_ORIGIN (tùy chọn).
 */
import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import { prisma } from './lib/prisma';
import { errorHandler, notFoundHandler } from './lib/http';
import { bootstrapRouter } from './routes/bootstrap';
import { coursesRouter } from './routes/courses';
import { instructorsRouter } from './routes/instructors';
import { reviewsRouter } from './routes/reviews';
import { enrollmentsRouter } from './routes/enrollments';

const app = express();
const port = Number(process.env.PORT) || 4000;

/* ----------------------------- Middleware ----------------------------- */

/**
 * CORS: cho phép frontend (khác origin/port) gọi API.
 * Mặc định cho phép mọi origin (phục vụ dev). Khi triển khai thật nên đặt
 * CORS_ORIGIN="https://ten-mien-frontend" (nhiều origin ngăn cách bằng dấu phẩy).
 */
const allowedOrigins = process.env.CORS_ORIGIN?.split(',').map((o) => o.trim()).filter(Boolean);
app.use(cors(allowedOrigins?.length ? { origin: allowedOrigins } : undefined));

/**
 * Parse body JSON. Giới hạn 15MB vì đánh giá có thể kèm tối đa 5 ảnh ≤ 2MB,
 * mã hóa base64 làm dung lượng tăng ~33%.
 */
app.use(express.json({ limit: '15mb' }));

/* ------------------------------- Routes ------------------------------- */

/** GET /health — kiểm tra API còn sống (dùng cho Docker healthcheck). */
app.get('/health', (_req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

app.use('/api/bootstrap', bootstrapRouter);
app.use('/api/courses', coursesRouter);
app.use('/api/instructors', instructorsRouter);
app.use('/api/reviews', reviewsRouter);
app.use('/api/enrollments', enrollmentsRouter);

/* ---------------------------- Error handling --------------------------- */
app.use(notFoundHandler);
app.use(errorHandler);

/* ------------------------------- Startup ------------------------------- */
const server = app.listen(port, () => {
  console.log(`CourseHub API server listening on http://localhost:${port}`);
});

/**
 * Tắt server an toàn (graceful shutdown) khi nhận SIGINT (Ctrl+C) / SIGTERM (docker stop):
 * ngừng nhận request mới rồi đóng connection pool tới MySQL.
 */
const shutdown = (signal: string) => {
  console.log(`Received ${signal}, shutting down...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
};
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
