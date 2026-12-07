/**
 * @file server/lib/prisma.ts
 * @description Khởi tạo một thể hiện (singleton) duy nhất của PrismaClient
 * dùng chung cho toàn bộ API server.
 *
 * Lý do dùng singleton: mỗi PrismaClient giữ một connection pool tới MySQL.
 * Nếu mỗi route tự tạo PrismaClient riêng sẽ làm cạn kết nối của DB.
 */
import { PrismaClient } from '@prisma/client';

/**
 * Đối tượng truy cập CSDL (Data Access Layer).
 * Chuỗi kết nối lấy từ biến môi trường `DATABASE_URL` (khai báo trong prisma/schema.prisma).
 */
export const prisma = new PrismaClient();
