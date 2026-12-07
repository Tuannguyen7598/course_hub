/**
 * @file src/lib/api.ts
 * @description Lớp truy cập API (API client / adapter) của frontend.
 * Mọi lời gọi HTTP tới backend Express đều đi qua module này, nhờ vậy các component
 * không phụ thuộc trực tiếp vào `fetch`, URL hay định dạng lỗi của server.
 *
 * Địa chỉ backend lấy từ biến môi trường `VITE_API_URL` (nhúng vào bundle lúc build),
 * mặc định http://localhost:4000.
 */
import type { Course, Instructor, Review, Enrollment } from '@/lib/mockData';

/** Lượt bình chọn "Hữu ích" của người dùng hiện tại. */
export interface ReviewVote {
  reviewId: string;
  value: number;
}

/** Dữ liệu khởi tạo trả về từ GET /api/bootstrap. */
interface BootstrapResponse {
  courses: Course[];
  instructors: Instructor[];
  reviews: Review[];
  enrollments: Enrollment[];
  reviewVotes: ReviewVote[];
}

/** Kết quả POST /api/reviews/:id/vote — cho biết vote vừa được thêm hay gỡ. */
type VoteToggleResponse = {
  action: 'added' | 'removed';
  review: Review;
};

/** Kết quả POST /api/enrollments/confirm — gồm ghi danh và khóa học đã cập nhật số chỗ. */
type ConfirmEnrollmentResponse = {
  enrollment: Enrollment;
  course: Course;
};

/** Dữ liệu tạo/cập nhật đánh giá (server tự sinh id, createdAt, helpfulCount, status). */
export type NewReview = Omit<Review, 'id' | 'createdAt' | 'helpfulCount' | 'status'>;

/** URL gốc của API, bỏ dấu "/" ở cuối để tránh "//" khi nối đường dẫn. */
const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:4000').replace(/\/$/, '');

/** Ghép URL đầy đủ từ đường dẫn tương đối (chấp nhận có hoặc không có "/" đầu). */
const buildUrl = (path: string) => `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;

/**
 * Hàm gọi HTTP dùng chung.
 * @typeParam T Kiểu dữ liệu JSON mong đợi trong response.
 * @param path    Đường dẫn API, ví dụ '/api/courses'.
 * @param options Tùy chọn fetch (method, body, headers...).
 * @returns Body JSON đã parse (undefined nếu response rỗng).
 * @throws Error với `message` lấy từ server (ví dụ "Lớp đã đủ chỗ") khi status không phải 2xx,
 *         để UI hiển thị trực tiếp qua toast.
 */
const request = async <T>(path: string, options: RequestInit = {}): Promise<T> => {
  const { headers, ...rest } = options;
  const response = await fetch(buildUrl(path), {
    ...rest,
    // Gộp header sau cùng để header mặc định không bị ghi đè mất khi truyền options.headers
    headers: { 'Content-Type': 'application/json', ...(headers || {}) }
  });

  const text = await response.text();
  let body: unknown;
  try {
    body = text ? JSON.parse(text) : undefined;
  } catch {
    body = undefined; // server trả về HTML/text (ví dụ lỗi proxy) → bỏ qua phần body
  }

  if (!response.ok) {
    const message = (body as { message?: string } | undefined)?.message || `Request failed (${response.status})`;
    throw new Error(message);
  }

  return body as T;
};

/** Tạo options cho request có body JSON. */
const jsonBody = (method: string, data: unknown): RequestInit => ({ method, body: JSON.stringify(data) });

/**
 * Tập hợp các hàm gọi REST API của CourseHub.
 * Mỗi hàm tương ứng một endpoint trong server/routes/*.ts.
 */
export const api = {
  /** GET /api/bootstrap — tải toàn bộ dữ liệu ban đầu cho người dùng. */
  fetchBootstrap: (userId: string) =>
    request<BootstrapResponse>(`/api/bootstrap?userId=${encodeURIComponent(userId)}`),

  /** POST /api/courses — tạo khóa học. */
  createCourse: (course: Omit<Course, 'id'>) => request<Course>('/api/courses', jsonBody('POST', course)),

  /** PUT /api/courses/:id — cập nhật khóa học. */
  updateCourse: (id: string, course: Omit<Course, 'id'>) =>
    request<Course>(`/api/courses/${encodeURIComponent(id)}`, jsonBody('PUT', course)),

  /** DELETE /api/courses/:id — xóa khóa học. */
  deleteCourse: (id: string) =>
    request<{ id: string }>(`/api/courses/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  /** POST /api/instructors — thêm giảng viên. */
  createInstructor: (instructor: Omit<Instructor, 'id'>) =>
    request<Instructor>('/api/instructors', jsonBody('POST', instructor)),

  /** PUT /api/instructors/:id — cập nhật giảng viên. */
  updateInstructor: (id: string, instructor: Omit<Instructor, 'id'>) =>
    request<Instructor>(`/api/instructors/${encodeURIComponent(id)}`, jsonBody('PUT', instructor)),

  /** DELETE /api/instructors/:id — xóa giảng viên (server chặn nếu còn khóa học). */
  deleteInstructor: (id: string) =>
    request<{ id: string }>(`/api/instructors/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  /** POST /api/reviews — gửi đánh giá mới. */
  createReview: (review: NewReview) => request<Review>('/api/reviews', jsonBody('POST', review)),

  /** POST /api/reviews/:id/vote — bật/tắt bình chọn hữu ích. */
  toggleReviewVote: (reviewId: string, userId: string) =>
    request<VoteToggleResponse>(`/api/reviews/${encodeURIComponent(reviewId)}/vote`, jsonBody('POST', { userId })),

  /** PATCH /api/reviews/:id/moderate — admin ẩn/hiện đánh giá. */
  moderateReview: (reviewId: string, status: 'visible' | 'hidden') =>
    request<Review>(`/api/reviews/${encodeURIComponent(reviewId)}/moderate`, jsonBody('PATCH', { status })),

  /** POST /api/enrollments/cart — thêm khóa học vào giỏ đăng ký. */
  addEnrollmentToCart: (courseId: string, userId: string) =>
    request<Enrollment>('/api/enrollments/cart', jsonBody('POST', { courseId, userId })),

  /** POST /api/enrollments/confirm — xác nhận đăng ký. */
  confirmEnrollment: (courseId: string, userId: string) =>
    request<ConfirmEnrollmentResponse>('/api/enrollments/confirm', jsonBody('POST', { courseId, userId }))
};
