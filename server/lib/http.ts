/**
 * @file server/lib/http.ts
 * @description Tiện ích HTTP dùng chung: lỗi nghiệp vụ có mã trạng thái, hàm kiểm tra dữ liệu
 * đầu vào và middleware xử lý lỗi tập trung cho Express.
 *
 * Express 5 tự động chuyển lỗi (exception / Promise bị reject) trong handler async
 * sang error middleware, nên các route chỉ cần `throw` thay vì try/catch lặp lại.
 */
import type { NextFunction, Request, Response } from 'express';
import { Prisma } from '@prisma/client';

/**
 * Lỗi nghiệp vụ kèm mã HTTP. Route ném lỗi này khi dữ liệu không hợp lệ (400),
 * không tìm thấy (404), xung đột (409)...
 */
export class HttpError extends Error {
  /**
   * @param status  Mã trạng thái HTTP trả về cho client.
   * @param message Thông điệp lỗi (frontend hiển thị qua toast).
   */
  constructor(
    public readonly status: number,
    message: string
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

/* ------------------------------------------------------------------ */
/* Hàm kiểm tra dữ liệu đầu vào (validation)                          */
/* ------------------------------------------------------------------ */

/**
 * Bắt buộc một trường là chuỗi không rỗng.
 * @throws HttpError 400 nếu thiếu hoặc rỗng.
 */
export const requireString = (value: unknown, field: string): string => {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new HttpError(400, `Trường "${field}" là bắt buộc`);
  }
  return value.trim();
};

/**
 * Lấy chuỗi tùy chọn; trả về giá trị mặc định nếu không truyền.
 */
export const optionalString = (value: unknown, fallback = ''): string =>
  typeof value === 'string' ? value.trim() : fallback;

/**
 * Bắt buộc một trường là số nằm trong khoảng [min, max].
 * Chấp nhận cả chuỗi số (ví dụ "3990000") do form HTML gửi lên.
 * @throws HttpError 400 nếu không phải số hợp lệ.
 */
export const requireNumber = (value: unknown, field: string, min = 0, max = Number.MAX_SAFE_INTEGER): number => {
  const num = typeof value === 'string' ? Number(value) : value;
  if (typeof num !== 'number' || !Number.isFinite(num) || num < min || num > max) {
    throw new HttpError(400, `Trường "${field}" phải là số trong khoảng ${min} - ${max}`);
  }
  return num;
};

/**
 * Chuẩn hóa mảng chuỗi (syllabus, expertise, images): loại bỏ phần tử rỗng.
 */
export const toCleanStringArray = (value: unknown): string[] =>
  Array.isArray(value) ? value.map((v) => String(v).trim()).filter(Boolean) : [];

/* ------------------------------------------------------------------ */
/* Middleware                                                          */
/* ------------------------------------------------------------------ */

/** Middleware 404 cho mọi route không khớp. */
export const notFoundHandler = (_req: Request, res: Response) => {
  res.status(404).json({ message: 'Route not found' });
};

/**
 * Middleware xử lý lỗi tập trung (phải có đủ 4 tham số để Express nhận diện).
 * - HttpError        → trả đúng mã + thông điệp.
 * - Prisma P2025     → 404 (bản ghi cần update/delete không tồn tại).
 * - Prisma P2003     → 400 (vi phạm khóa ngoại, ví dụ instructorId không tồn tại).
 * - Prisma P2002     → 409 (vi phạm ràng buộc unique).
 * - Lỗi khác         → 500, ghi log ra console để debug.
 */
export const errorHandler = (error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (error instanceof HttpError) {
    return res.status(error.status).json({ message: error.message });
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2025') return res.status(404).json({ message: 'Không tìm thấy bản ghi' });
    if (error.code === 'P2003') return res.status(400).json({ message: 'Dữ liệu liên kết không hợp lệ' });
    if (error.code === 'P2002') return res.status(409).json({ message: 'Dữ liệu đã tồn tại' });
  }

  // Lỗi body JSON không parse được (do express.json ném ra)
  if (error instanceof SyntaxError && 'body' in error) {
    return res.status(400).json({ message: 'Body JSON không hợp lệ' });
  }

  // Lỗi body quá lớn (vượt giới hạn express.json)
  if (error && typeof error === 'object' && 'type' in error && error.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Dữ liệu gửi lên quá lớn' });
  }

  console.error('[API] Unexpected error:', error);
  res.status(500).json({ message: 'Lỗi máy chủ, vui lòng thử lại sau' });
};
