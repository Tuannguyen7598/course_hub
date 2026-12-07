/**
 * @file prisma/seed.ts
 * @description Script nạp dữ liệu mẫu vào MySQL (chạy bằng `npm run prisma:seed`).
 * Nguồn dữ liệu: src/lib/mockData.ts (dùng chung với chế độ offline của frontend),
 * nhờ đó dữ liệu demo khi có/không có API là giống nhau.
 *
 * Lưu ý: script XÓA SẠCH dữ liệu cũ của 5 bảng trước khi nạp lại.
 */
import 'dotenv/config';
import { PrismaClient, ReviewStatus } from '@prisma/client';
import { mockCourses, mockInstructors, mockReviews } from '../src/lib/mockData';

const prisma = new PrismaClient();

/** Đổi trạng thái đánh giá dạng chữ thường (mock) → enum ReviewStatus của Prisma. */
const toReviewStatus = (status: 'visible' | 'hidden'): ReviewStatus =>
  status === 'hidden' ? 'HIDDEN' : 'VISIBLE';

/**
 * Quy trình seed:
 *  1. Xóa dữ liệu theo thứ tự con → cha để không vi phạm khóa ngoại
 *     (ReviewVote → Review → Enrollment → Course → Instructor).
 *  2. Nạp Instructor → Course → Review bằng createMany (một câu INSERT nhiều dòng, nhanh hơn insert lẻ).
 */
async function main() {
  // Bước 1: dọn dữ liệu cũ
  await prisma.reviewVote.deleteMany();
  await prisma.review.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.course.deleteMany();
  await prisma.instructor.deleteMany();

  // Bước 2: nạp giảng viên (phải có trước vì Course tham chiếu instructorId)
  await prisma.instructor.createMany({
    data: mockInstructors.map((instructor) => ({
      id: instructor.id,
      name: instructor.name,
      bio: instructor.bio,
      avatar: instructor.avatar,
      expertise: instructor.expertise
    }))
  });

  // Bước 3: nạp khóa học
  await prisma.course.createMany({
    data: mockCourses.map((course) => ({
      id: course.id,
      title: course.title,
      description: course.description,
      category: course.category,
      level: course.level,
      instructorId: course.instructorId,
      fee: course.fee,
      totalSeats: course.totalSeats,
      enrolledSeats: course.enrolledSeats,
      syllabus: course.syllabus,
      schedule: course.schedule,
      duration: course.duration,
      thumbnail: course.thumbnail
    }))
  });

  // Bước 4: nạp đánh giá mẫu
  await prisma.review.createMany({
    data: mockReviews.map((review) => ({
      id: review.id,
      courseId: review.courseId,
      userId: review.userId,
      userName: review.userName,
      userAvatar: review.userAvatar,
      rating: review.rating,
      content: review.content,
      images: review.images,
      createdAt: new Date(review.createdAt),
      helpfulCount: review.helpfulCount,
      status: toReviewStatus(review.status)
    }))
  });

  console.log(
    `Seed xong: ${mockInstructors.length} giảng viên, ${mockCourses.length} khóa học, ${mockReviews.length} đánh giá`
  );
}

// Chạy seed và luôn đóng kết nối DB; thoát mã 1 nếu lỗi để CI/Docker nhận biết thất bại
main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
