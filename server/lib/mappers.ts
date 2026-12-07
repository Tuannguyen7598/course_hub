/**
 * @file server/lib/mappers.ts
 * @description Lớp chuyển đổi dữ liệu (DTO mapper) giữa entity Prisma (bản ghi trong MySQL)
 * và object "public" trả về cho frontend qua JSON.
 *
 * Tại sao cần mapper?
 *  - Cột JSON trong MySQL (expertise, syllabus, images) được Prisma trả về dạng `JsonValue`,
 *    cần ép về `string[]` để frontend dùng an toàn.
 *  - Enum trong DB viết HOA (VISIBLE/HIDDEN, CART/CONFIRMED), frontend dùng chữ thường.
 *  - Kiểu `Date` phải chuyển sang chuỗi ISO-8601 trước khi gửi JSON.
 *  - Ẩn các cột nội bộ (createdAt/updatedAt của Course, Instructor) không cần cho UI.
 */
import type { EnrollmentStatus, Prisma, ReviewStatus } from '@prisma/client';

/* ------------------------------------------------------------------ */
/* Kiểu dữ liệu public (khớp với interface trong src/lib/mockData.ts) */
/* ------------------------------------------------------------------ */

/** Thông tin giảng viên trả về cho client. */
export type PublicInstructor = {
  id: string;
  name: string;
  bio: string;
  avatar: string;
  expertise: string[];
};

/** Thông tin khóa học trả về cho client. */
export type PublicCourse = {
  id: string;
  title: string;
  description: string;
  category: string;
  level: string;
  instructorId: string;
  fee: number;
  totalSeats: number;
  enrolledSeats: number;
  syllabus: string[];
  schedule: string;
  duration: string;
  thumbnail: string;
};

/** Đánh giá của học viên trả về cho client. */
export type PublicReview = {
  id: string;
  courseId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  rating: number;
  content: string;
  images: string[];
  createdAt: string;
  helpfulCount: number;
  status: 'visible' | 'hidden';
};

/** Bản ghi ghi danh (giỏ đăng ký / đã xác nhận) trả về cho client. */
export type PublicEnrollment = {
  id: string;
  courseId: string;
  userId: string;
  status: 'cart' | 'confirmed';
  createdAt: string;
};

/** Lượt bình chọn "Hữu ích" của người dùng hiện tại. */
export type PublicReviewVote = {
  reviewId: string;
  value: number;
};

/* ------------------------------------------------------------------ */
/* Kiểu entity do Prisma sinh ra từ schema.prisma                      */
/* ------------------------------------------------------------------ */
type InstructorEntity = Prisma.InstructorGetPayload<Prisma.InstructorDefaultArgs>;
type CourseEntity = Prisma.CourseGetPayload<Prisma.CourseDefaultArgs>;
type ReviewEntity = Prisma.ReviewGetPayload<Prisma.ReviewDefaultArgs>;
type EnrollmentEntity = Prisma.EnrollmentGetPayload<Prisma.EnrollmentDefaultArgs>;
type ReviewVoteEntity = Prisma.ReviewVoteGetPayload<Prisma.ReviewVoteDefaultArgs>;

/**
 * Chuyển giá trị cột JSON thành mảng chuỗi.
 * @param value Giá trị JSON đọc từ DB (có thể null hoặc không phải mảng nếu dữ liệu lỗi).
 * @returns Mảng chuỗi; trả về mảng rỗng nếu dữ liệu không hợp lệ.
 */
export const toStringArray = (value: Prisma.JsonValue | null): string[] =>
  Array.isArray(value) ? value.map((entry) => String(entry)) : [];

/** Đổi enum ReviewStatus (DB) → chuỗi chữ thường cho client. */
export const toReviewStatus = (status: ReviewStatus): PublicReview['status'] =>
  status === 'HIDDEN' ? 'hidden' : 'visible';

/** Đổi enum EnrollmentStatus (DB) → chuỗi chữ thường cho client. */
export const toEnrollmentStatus = (status: EnrollmentStatus): PublicEnrollment['status'] =>
  status === 'CONFIRMED' ? 'confirmed' : 'cart';

/** Ánh xạ bản ghi bảng `Instructor` → PublicInstructor. */
export const mapInstructor = (instructor: InstructorEntity): PublicInstructor => ({
  id: instructor.id,
  name: instructor.name,
  bio: instructor.bio,
  avatar: instructor.avatar,
  expertise: toStringArray(instructor.expertise)
});

/** Ánh xạ bản ghi bảng `Course` → PublicCourse. */
export const mapCourse = (course: CourseEntity): PublicCourse => ({
  id: course.id,
  title: course.title,
  description: course.description,
  category: course.category,
  level: course.level,
  instructorId: course.instructorId,
  fee: course.fee,
  totalSeats: course.totalSeats,
  enrolledSeats: course.enrolledSeats,
  syllabus: toStringArray(course.syllabus),
  schedule: course.schedule,
  duration: course.duration,
  thumbnail: course.thumbnail
});

/** Ánh xạ bản ghi bảng `Review` → PublicReview. */
export const mapReview = (review: ReviewEntity): PublicReview => ({
  id: review.id,
  courseId: review.courseId,
  userId: review.userId,
  userName: review.userName,
  userAvatar: review.userAvatar,
  rating: review.rating,
  content: review.content,
  images: toStringArray(review.images),
  createdAt: review.createdAt.toISOString(),
  helpfulCount: review.helpfulCount,
  status: toReviewStatus(review.status)
});

/** Ánh xạ bản ghi bảng `Enrollment` → PublicEnrollment. */
export const mapEnrollment = (enrollment: EnrollmentEntity): PublicEnrollment => ({
  id: enrollment.id,
  courseId: enrollment.courseId,
  userId: enrollment.userId,
  status: toEnrollmentStatus(enrollment.status),
  createdAt: enrollment.createdAt.toISOString()
});

/** Ánh xạ bản ghi bảng `ReviewVote` → PublicReviewVote (chỉ giữ reviewId + value). */
export const mapReviewVote = (vote: ReviewVoteEntity): PublicReviewVote => ({
  reviewId: vote.reviewId,
  value: vote.value
});
