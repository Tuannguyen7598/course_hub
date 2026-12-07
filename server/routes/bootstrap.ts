/**
 * @file server/routes/bootstrap.ts
 * @description API khởi tạo dữ liệu cho frontend trong MỘT request duy nhất.
 *
 * GET /api/bootstrap?userId=<id>
 * Thay vì frontend gọi 5 API riêng lẻ khi mở trang, endpoint này truy vấn song song
 * (Promise.all) 5 bảng và trả về một object gộp, giúp giảm số round-trip mạng.
 */
import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { mapCourse, mapEnrollment, mapInstructor, mapReview, mapReviewVote } from '../lib/mappers';

export const bootstrapRouter = Router();

/**
 * GET /api/bootstrap
 * Query: `userId` (tùy chọn) — nếu có sẽ lấy thêm ghi danh và lượt vote của người dùng đó.
 * Response: `{ courses, instructors, reviews, enrollments, reviewVotes }`.
 */
bootstrapRouter.get('/', async (req, res) => {
  const userId = typeof req.query.userId === 'string' ? req.query.userId : '';

  const [courses, instructors, reviews, enrollments, reviewVotes] = await Promise.all([
    prisma.course.findMany({ orderBy: { createdAt: 'desc' } }),
    prisma.instructor.findMany({ orderBy: { name: 'asc' } }),
    prisma.review.findMany({ orderBy: { createdAt: 'desc' } }),
    userId ? prisma.enrollment.findMany({ where: { userId } }) : [],
    userId ? prisma.reviewVote.findMany({ where: { userId } }) : []
  ]);

  res.json({
    courses: courses.map(mapCourse),
    instructors: instructors.map(mapInstructor),
    reviews: reviews.map(mapReview),
    enrollments: enrollments.map(mapEnrollment),
    reviewVotes: reviewVotes.map(mapReviewVote)
  });
});
