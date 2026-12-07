/**
 * @file server/routes/courses.ts
 * @description API quản lý khóa học (bảng `Course`).
 *
 * | Method | Endpoint           | Chức năng                                |
 * |--------|--------------------|------------------------------------------|
 * | GET    | /api/courses       | Lấy danh sách khóa học (mới nhất trước) |
 * | POST   | /api/courses       | Tạo khóa học mới                         |
 * | PUT    | /api/courses/:id   | Cập nhật khóa học                         |
 * | DELETE | /api/courses/:id   | Xóa khóa học (cascade review/enrollment) |
 */
import { Router } from 'express';
import type { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { mapCourse } from '../lib/mappers';
import { HttpError, optionalString, requireNumber, requireString, toCleanStringArray } from '../lib/http';

export const coursesRouter = Router();

/** Các trình độ hợp lệ của khóa học (đồng bộ với form admin và bộ lọc trang chủ). */
const COURSE_LEVELS = ['Cơ bản', 'Trung cấp', 'Nâng cao'];

/**
 * Kiểm tra và chuẩn hóa payload khóa học gửi từ form quản trị.
 * @param body Body JSON của request.
 * @returns Dữ liệu sẵn sàng ghi vào bảng Course (chưa gồm enrolledSeats).
 * @throws HttpError 400 khi thiếu trường bắt buộc hoặc giá trị sai.
 */
const parseCoursePayload = (body: Record<string, unknown>) => {
  const level = requireString(body.level, 'level');
  if (!COURSE_LEVELS.includes(level)) {
    throw new HttpError(400, `Trình độ phải là một trong: ${COURSE_LEVELS.join(', ')}`);
  }

  return {
    title: requireString(body.title, 'title'),
    description: requireString(body.description, 'description'),
    category: requireString(body.category, 'category'),
    level,
    instructorId: requireString(body.instructorId, 'instructorId'),
    fee: requireNumber(body.fee, 'fee', 0),
    totalSeats: Math.floor(requireNumber(body.totalSeats, 'totalSeats', 1, 10_000)),
    syllabus: toCleanStringArray(body.syllabus),
    schedule: optionalString(body.schedule),
    duration: optionalString(body.duration),
    thumbnail: optionalString(body.thumbnail)
  };
};

/**
 * GET /api/courses
 * Trả về toàn bộ khóa học, sắp xếp theo ngày tạo giảm dần.
 */
coursesRouter.get('/', async (_req, res) => {
  const courses = await prisma.course.findMany({ orderBy: { createdAt: 'desc' } });
  res.json(courses.map(mapCourse));
});

/**
 * POST /api/courses
 * Tạo khóa học mới. Số chỗ đã đăng ký (enrolledSeats) luôn bắt đầu từ 0.
 * Trả về 201 + khóa học vừa tạo.
 */
coursesRouter.post('/', async (req, res) => {
  const data = parseCoursePayload(req.body ?? {});
  const course = await prisma.course.create({
    data: { ...data, enrolledSeats: 0 }
  });
  res.status(201).json(mapCourse(course));
});

/**
 * PUT /api/courses/:id
 * Cập nhật thông tin khóa học.
 * - Không cho phép client ghi đè `enrolledSeats` (chỉ thay đổi qua luồng xác nhận đăng ký),
 *   tránh việc sửa khóa học làm mất số học viên đã ghi danh.
 * - Không cho giảm `totalSeats` xuống thấp hơn số chỗ đã có người đăng ký.
 */
coursesRouter.put('/:id', async (req, res) => {
  const { id } = req.params;
  const data = parseCoursePayload(req.body ?? {});

  const existing = await prisma.course.findUnique({ where: { id }, select: { enrolledSeats: true } });
  if (!existing) throw new HttpError(404, 'Không tìm thấy khóa học');
  if (data.totalSeats < existing.enrolledSeats) {
    throw new HttpError(400, `Số chỗ tối đa không được nhỏ hơn số học viên đã đăng ký (${existing.enrolledSeats})`);
  }

  const course = await prisma.course.update({ where: { id }, data: data satisfies Prisma.CourseUncheckedUpdateInput });
  res.json(mapCourse(course));
});

/**
 * DELETE /api/courses/:id
 * Xóa khóa học. Các Review/Enrollment liên quan bị xóa theo (onDelete: Cascade trong schema).
 * Trả về `{ id }` của khóa học đã xóa.
 */
coursesRouter.delete('/:id', async (req, res) => {
  const { id } = req.params;
  await prisma.course.delete({ where: { id } });
  res.json({ id });
});
