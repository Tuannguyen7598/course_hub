/**
 * @file server/routes/instructors.ts
 * @description API quản lý giảng viên (bảng `Instructor`).
 *
 * | Method | Endpoint              | Chức năng                                   |
 * |--------|-----------------------|---------------------------------------------|
 * | GET    | /api/instructors      | Danh sách giảng viên (A → Z)                |
 * | POST   | /api/instructors      | Thêm giảng viên                             |
 * | PUT    | /api/instructors/:id  | Cập nhật giảng viên                          |
 * | DELETE | /api/instructors/:id  | Xóa giảng viên (chặn nếu còn khóa học)      |
 */
import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { mapInstructor } from '../lib/mappers';
import { HttpError, optionalString, requireString, toCleanStringArray } from '../lib/http';

export const instructorsRouter = Router();

/**
 * Sinh ảnh đại diện mặc định từ dịch vụ ngoài DiceBear khi admin để trống URL avatar.
 * API ngoài: GET https://api.dicebear.com/7.x/avataaars/svg?seed=<chuỗi>
 * (trả về ảnh SVG, cùng seed luôn cho cùng một ảnh; không cần API key).
 */
const defaultAvatar = (seed: string) =>
  `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;

/**
 * Kiểm tra và chuẩn hóa payload giảng viên.
 * @throws HttpError 400 khi thiếu họ tên hoặc giới thiệu.
 */
const parseInstructorPayload = (body: Record<string, unknown>) => {
  const name = requireString(body.name, 'name');
  return {
    name,
    bio: requireString(body.bio, 'bio'),
    avatar: optionalString(body.avatar) || defaultAvatar(name),
    expertise: toCleanStringArray(body.expertise)
  };
};

/** GET /api/instructors — danh sách giảng viên sắp xếp theo tên. */
instructorsRouter.get('/', async (_req, res) => {
  const instructors = await prisma.instructor.findMany({ orderBy: { name: 'asc' } });
  res.json(instructors.map(mapInstructor));
});

/** POST /api/instructors — thêm giảng viên mới, trả về 201. */
instructorsRouter.post('/', async (req, res) => {
  const instructor = await prisma.instructor.create({ data: parseInstructorPayload(req.body ?? {}) });
  res.status(201).json(mapInstructor(instructor));
});

/** PUT /api/instructors/:id — cập nhật thông tin giảng viên. 404 nếu không tồn tại. */
instructorsRouter.put('/:id', async (req, res) => {
  const instructor = await prisma.instructor.update({
    where: { id: req.params.id },
    data: parseInstructorPayload(req.body ?? {})
  });
  res.json(mapInstructor(instructor));
});

/**
 * DELETE /api/instructors/:id
 * Ràng buộc nghiệp vụ: không được xóa giảng viên đang phụ trách khóa học
 * (khóa ngoại Course.instructorId không có cascade), trả 400 kèm số khóa học liên quan.
 */
instructorsRouter.delete('/:id', async (req, res) => {
  const { id } = req.params;
  const linkedCourses = await prisma.course.count({ where: { instructorId: id } });
  if (linkedCourses > 0) {
    throw new HttpError(400, `Không thể xóa giảng viên đang phụ trách ${linkedCourses} khóa học`);
  }
  await prisma.instructor.delete({ where: { id } });
  res.json({ id });
});
