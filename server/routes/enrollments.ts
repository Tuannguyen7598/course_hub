/**
 * @file server/routes/enrollments.ts
 * @description API ghi danh khóa học (bảng `Enrollment`), quy trình 2 bước:
 *   Bước 1 — thêm vào giỏ (status = CART)
 *   Bước 2 — xác nhận đăng ký (status = CONFIRMED, tăng Course.enrolledSeats)
 *
 * | Method | Endpoint                  | Chức năng                       |
 * |--------|---------------------------|---------------------------------|
 * | POST   | /api/enrollments/cart     | Thêm khóa học vào giỏ đăng ký   |
 * | POST   | /api/enrollments/confirm  | Xác nhận đăng ký, giữ chỗ       |
 */
import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { mapCourse, mapEnrollment } from '../lib/mappers';
import { HttpError, requireString } from '../lib/http';

export const enrollmentsRouter = Router();

/**
 * POST /api/enrollments/cart
 * Body: `{ courseId, userId }`.
 * - Idempotent: nếu người dùng đã có bản ghi với khóa học này thì trả lại bản ghi cũ (200).
 * - Chặn thêm vào giỏ khi khóa học đã hết chỗ.
 * - Ngược lại tạo bản ghi mới trạng thái CART (201).
 */
enrollmentsRouter.post('/cart', async (req, res) => {
  const courseId = requireString(req.body?.courseId, 'courseId');
  const userId = requireString(req.body?.userId, 'userId');

  const existing = await prisma.enrollment.findFirst({ where: { courseId, userId } });
  if (existing) return res.json(mapEnrollment(existing));

  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) throw new HttpError(404, 'Không tìm thấy khóa học');
  if (course.enrolledSeats >= course.totalSeats) throw new HttpError(400, 'Lớp đã đủ chỗ');

  const enrollment = await prisma.enrollment.create({ data: { courseId, userId, status: 'CART' } });
  res.status(201).json(mapEnrollment(enrollment));
});

/**
 * POST /api/enrollments/confirm
 * Body: `{ courseId, userId }`.
 * Thuật toán xác nhận đăng ký (chạy trong interactive transaction):
 *  1. Tìm bản ghi Enrollment của user cho khóa học → 404 nếu chưa thêm vào giỏ.
 *  2. Nếu đã CONFIRMED → trả về luôn, KHÔNG tăng ghế lần nữa (tránh đếm trùng khi bấm 2 lần).
 *  3. Tăng enrolledSeats có điều kiện `enrolledSeats < totalSeats` bằng updateMany:
 *     câu lệnh UPDATE ... WHERE là nguyên tử, nên khi nhiều người cùng giành chỗ cuối
 *     chỉ một người thành công; số dòng cập nhật = 0 nghĩa là lớp đã đầy → 400.
 *  4. Chuyển Enrollment sang CONFIRMED.
 * Trả về `{ enrollment, course }` để frontend cập nhật cả trạng thái nút và số chỗ còn trống.
 */
enrollmentsRouter.post('/confirm', async (req, res) => {
  const courseId = requireString(req.body?.courseId, 'courseId');
  const userId = requireString(req.body?.userId, 'userId');

  const result = await prisma.$transaction(async (tx) => {
    const enrollment = await tx.enrollment.findFirst({ where: { courseId, userId } });
    if (!enrollment) throw new HttpError(404, 'Chưa có khóa học trong giỏ đăng ký');

    if (enrollment.status === 'CONFIRMED') {
      const course = await tx.course.findUniqueOrThrow({ where: { id: courseId } });
      return { enrollment, course };
    }

    // Tăng ghế có điều kiện — tránh vượt quá số chỗ tối đa (race condition)
    const { count } = await tx.course.updateMany({
      where: { id: courseId, enrolledSeats: { lt: tx.course.fields.totalSeats } },
      data: { enrolledSeats: { increment: 1 } }
    });
    if (count === 0) throw new HttpError(400, 'Lớp đã đủ chỗ');

    const updatedEnrollment = await tx.enrollment.update({
      where: { id: enrollment.id },
      data: { status: 'CONFIRMED' }
    });
    const updatedCourse = await tx.course.findUniqueOrThrow({ where: { id: courseId } });
    return { enrollment: updatedEnrollment, course: updatedCourse };
  });

  res.json({
    enrollment: mapEnrollment(result.enrollment),
    course: mapCourse(result.course)
  });
});
