/**
 * @file server/routes/reviews.ts
 * @description API đánh giá khóa học (bảng `Review`) và bình chọn hữu ích (bảng `ReviewVote`).
 *
 * | Method | Endpoint                    | Chức năng                                   |
 * |--------|-----------------------------|---------------------------------------------|
 * | GET    | /api/reviews                | Danh sách đánh giá (mới nhất trước)         |
 * | POST   | /api/reviews                | Học viên gửi đánh giá mới                   |
 * | PATCH  | /api/reviews/:id/moderate   | Admin ẩn / hiện đánh giá                    |
 * | POST   | /api/reviews/:id/vote       | Bật/tắt bình chọn "Hữu ích" (toggle)        |
 */
import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { mapReview } from '../lib/mappers';
import { HttpError, optionalString, requireNumber, requireString, toCleanStringArray } from '../lib/http';

export const reviewsRouter = Router();

/** Giới hạn nghiệp vụ cho một đánh giá (đồng bộ với ReviewForm ở frontend). */
const REVIEW_RULES = {
  minContentLength: 10,
  maxContentLength: 1000,
  maxImages: 5
};

/** GET /api/reviews — tất cả đánh giá (kể cả đã ẩn, phục vụ trang kiểm duyệt). */
reviewsRouter.get('/', async (_req, res) => {
  const reviews = await prisma.review.findMany({ orderBy: { createdAt: 'desc' } });
  res.json(reviews.map(mapReview));
});

/**
 * POST /api/reviews
 * Tạo đánh giá mới với trạng thái mặc định VISIBLE.
 * Kiểm tra: rating 1–5, nội dung 10–1000 ký tự, tối đa 5 ảnh (chuỗi base64 data URL).
 */
reviewsRouter.post('/', async (req, res) => {
  const body = req.body ?? {};
  const content = requireString(body.content, 'content');
  if (content.length < REVIEW_RULES.minContentLength || content.length > REVIEW_RULES.maxContentLength) {
    throw new HttpError(
      400,
      `Nội dung phải từ ${REVIEW_RULES.minContentLength} đến ${REVIEW_RULES.maxContentLength} ký tự`
    );
  }

  const images = toCleanStringArray(body.images);
  if (images.length > REVIEW_RULES.maxImages) {
    throw new HttpError(400, `Tối đa ${REVIEW_RULES.maxImages} hình ảnh`);
  }

  const review = await prisma.review.create({
    data: {
      courseId: requireString(body.courseId, 'courseId'),
      userId: requireString(body.userId, 'userId'),
      userName: requireString(body.userName, 'userName'),
      userAvatar: optionalString(body.userAvatar),
      rating: Math.round(requireNumber(body.rating, 'rating', 1, 5)),
      content,
      images,
      status: 'VISIBLE'
    }
  });
  res.status(201).json(mapReview(review));
});

/**
 * PATCH /api/reviews/:id/moderate
 * Body: `{ status: 'visible' | 'hidden' }`.
 * Admin thay đổi trạng thái hiển thị của đánh giá. Đánh giá bị ẩn không được tính
 * vào điểm trung bình và không hiển thị ở trang chi tiết khóa học.
 */
reviewsRouter.patch('/:id/moderate', async (req, res) => {
  const { status } = req.body ?? {};
  if (status !== 'visible' && status !== 'hidden') {
    throw new HttpError(400, 'status phải là "visible" hoặc "hidden"');
  }

  const review = await prisma.review.update({
    where: { id: req.params.id },
    data: { status: status === 'hidden' ? 'HIDDEN' : 'VISIBLE' }
  });
  res.json(mapReview(review));
});

/**
 * POST /api/reviews/:id/vote
 * Body: `{ userId }`.
 * Thuật toán toggle bình chọn "Hữu ích":
 *  1. Tìm ReviewVote theo khóa unique (reviewId, userId).
 *  2. Nếu đã có → xóa vote và giảm helpfulCount 1.
 *     Nếu chưa có → tạo vote và tăng helpfulCount 1.
 *  3. Hai thao tác chạy trong cùng một transaction để bộ đếm luôn khớp số vote thật.
 * Trả về `{ action: 'added' | 'removed', review }`.
 */
reviewsRouter.post('/:id/vote', async (req, res) => {
  const { id } = req.params;
  const userId = requireString(req.body?.userId, 'userId');

  const voteKey = { reviewId_userId: { reviewId: id, userId } };
  const existingVote = await prisma.reviewVote.findUnique({ where: voteKey });

  if (existingVote) {
    const [, review] = await prisma.$transaction([
      prisma.reviewVote.delete({ where: voteKey }),
      prisma.review.update({ where: { id }, data: { helpfulCount: { decrement: 1 } } })
    ]);
    return res.json({ action: 'removed', review: mapReview(review) });
  }

  const [, review] = await prisma.$transaction([
    prisma.reviewVote.create({ data: { reviewId: id, userId, value: 1 } }),
    prisma.review.update({ where: { id }, data: { helpfulCount: { increment: 1 } } })
  ]);
  res.json({ action: 'added', review: mapReview(review) });
});
