/**
 * @file src/contexts/AppContext.tsx
 * @description Lớp quản lý trạng thái toàn cục (global state) của frontend bằng React Context.
 *
 * Vai trò:
 *  - Giữ dữ liệu courses / instructors / reviews / enrollments / reviewVotes trong bộ nhớ.
 *  - Cung cấp các hàm nghiệp vụ (thêm đánh giá, đăng ký, CRUD khóa học...) cho component.
 *    Mỗi hàm gọi API qua `api` rồi cập nhật state cục bộ bằng dữ liệu server trả về
 *    (không cần tải lại toàn bộ trang).
 *  - Fallback: nếu không kết nối được API khi khởi động, dùng dữ liệu mẫu (mockData)
 *    và hiển thị cảnh báo để người dùng vẫn xem được giao diện.
 *
 * Luồng: Component → useApp() → hàm trong AppContext → api.ts → Express API → MySQL.
 */
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { mockCourses, mockInstructors, mockReviews, type Course, type Instructor, type Review, type Enrollment } from '@/lib/mockData';
import { api, type NewReview, type ReviewVote } from '@/lib/api';

/** Trạng thái ghi danh của người dùng với một khóa học. */
export type EnrollmentStatus = 'none' | 'cart' | 'confirmed';

/** Mọi giá trị và hàm mà AppContext cung cấp cho component con. */
interface AppContextType {
  courses: Course[];
  instructors: Instructor[];
  reviews: Review[];
  enrollments: Enrollment[];
  reviewVotes: ReviewVote[];
  /** Id người dùng hiện tại (bản demo chưa có đăng nhập nên cố định). */
  currentUserId: string;
  /** true trong lúc tải dữ liệu khởi tạo. */
  isLoading: boolean;
  /** Thông báo lỗi khi không gọi được API (đang dùng dữ liệu mẫu). */
  error: string | null;
  /** Tải lại toàn bộ dữ liệu từ API. */
  refresh: () => Promise<void>;
  addReview: (review: NewReview) => Promise<void>;
  toggleReviewVote: (reviewId: string) => Promise<void>;
  moderateReview: (reviewId: string, status: 'visible' | 'hidden') => Promise<void>;
  addToCart: (courseId: string) => Promise<void>;
  confirmEnrollment: (courseId: string) => Promise<void>;
  getEnrollmentStatus: (courseId: string) => EnrollmentStatus;
  addCourse: (course: Omit<Course, 'id'>) => Promise<void>;
  updateCourse: (id: string, course: Partial<Course>) => Promise<void>;
  deleteCourse: (id: string) => Promise<void>;
  addInstructor: (instructor: Omit<Instructor, 'id'>) => Promise<void>;
  updateInstructor: (id: string, instructor: Partial<Instructor>) => Promise<void>;
  deleteInstructor: (id: string) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

/** Người dùng demo cố định (hệ thống chưa tích hợp xác thực). */
const DEMO_USER_ID = 'demo-user-1';

/**
 * Provider bọc toàn bộ ứng dụng (khai báo trong App.tsx).
 * @param children Cây component cần truy cập state chung.
 */
export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [reviewVotes, setReviewVotes] = useState<ReviewVote[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const currentUserId = DEMO_USER_ID;

  /**
   * Tải dữ liệu khởi tạo qua GET /api/bootstrap.
   * Lỗi mạng/API → chuyển sang dữ liệu mẫu và đặt thông báo `error`.
   */
  const loadBootstrap = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await api.fetchBootstrap(currentUserId);
      setCourses(data.courses);
      setInstructors(data.instructors);
      setReviews(data.reviews);
      setEnrollments(data.enrollments);
      setReviewVotes(data.reviewVotes);
    } catch (err) {
      console.error(err);
      setError('Không thể kết nối API, đang hiển thị dữ liệu mẫu.');
      setCourses(mockCourses);
      setInstructors(mockInstructors);
      setReviews(mockReviews);
      setEnrollments([]);
      setReviewVotes([]);
    } finally {
      setIsLoading(false);
    }
  }, [currentUserId]);

  // Tải dữ liệu một lần khi ứng dụng khởi động
  useEffect(() => {
    loadBootstrap();
  }, [loadBootstrap]);

  /* ------------------------------ Đánh giá ------------------------------ */

  /** Gửi đánh giá mới và chèn lên đầu danh sách. */
  const addReview = useCallback(async (review: NewReview) => {
    const created = await api.createReview(review);
    setReviews(prev => [created, ...prev]);
  }, []);

  /** Bật/tắt "Hữu ích": cập nhật helpfulCount của review và danh sách vote của người dùng. */
  const toggleReviewVote = useCallback(async (reviewId: string) => {
    const result = await api.toggleReviewVote(reviewId, currentUserId);
    setReviews(prev => prev.map(review => (review.id === reviewId ? result.review : review)));
    setReviewVotes(prev =>
      result.action === 'added'
        ? [...prev, { reviewId, value: 1 }]
        : prev.filter(vote => vote.reviewId !== reviewId)
    );
  }, [currentUserId]);

  /** Admin ẩn/hiện một đánh giá. */
  const moderateReview = useCallback(async (reviewId: string, status: 'visible' | 'hidden') => {
    const updated = await api.moderateReview(reviewId, status);
    setReviews(prev => prev.map(review => (review.id === reviewId ? updated : review)));
  }, []);

  /* ------------------------------ Ghi danh ------------------------------ */

  /** Bước 1 đăng ký: thêm khóa học vào giỏ (bỏ qua nếu đã có trong state). */
  const addToCart = useCallback(async (courseId: string) => {
    const enrollment = await api.addEnrollmentToCart(courseId, currentUserId);
    setEnrollments(prev => (prev.some(e => e.id === enrollment.id) ? prev : [...prev, enrollment]));
  }, [currentUserId]);

  /** Bước 2 đăng ký: xác nhận, đồng thời cập nhật số chỗ đã đăng ký của khóa học. */
  const confirmEnrollment = useCallback(async (courseId: string) => {
    const { enrollment, course } = await api.confirmEnrollment(courseId, currentUserId);
    setEnrollments(prev => prev.map(e => (e.id === enrollment.id ? enrollment : e)));
    setCourses(prev => prev.map(c => (c.id === course.id ? course : c)));
  }, [currentUserId]);

  /**
   * Bảng tra courseId → trạng thái ghi danh, tính lại chỉ khi `enrollments` đổi.
   * Giúp getEnrollmentStatus tra cứu O(1) thay vì duyệt mảng mỗi lần render.
   */
  const enrollmentStatusMap = useMemo(() => {
    const map = new Map<string, EnrollmentStatus>();
    enrollments
      .filter(e => e.userId === currentUserId)
      .forEach(e => map.set(e.courseId, e.status));
    return map;
  }, [enrollments, currentUserId]);

  /** Trả về 'none' | 'cart' | 'confirmed' cho một khóa học. */
  const getEnrollmentStatus = useCallback(
    (courseId: string): EnrollmentStatus => enrollmentStatusMap.get(courseId) ?? 'none',
    [enrollmentStatusMap]
  );

  /* ------------------------------ Khóa học ------------------------------ */

  /** Tạo khóa học mới (thêm vào đầu danh sách). */
  const addCourse = useCallback(async (course: Omit<Course, 'id'>) => {
    const created = await api.createCourse(course);
    setCourses(prev => [created, ...prev]);
  }, []);

  /**
   * Cập nhật khóa học: gộp dữ liệu cũ + phần thay đổi để gửi đủ trường cho PUT.
   * @throws Error nếu không tìm thấy khóa học trong state.
   */
  const updateCourse = useCallback(async (id: string, course: Partial<Course>) => {
    const existing = courses.find(c => c.id === id);
    if (!existing) throw new Error('Không tìm thấy khóa học');
    const { id: _id, ...rest } = { ...existing, ...course };
    const updated = await api.updateCourse(id, rest);
    setCourses(prev => prev.map(c => (c.id === id ? updated : c)));
  }, [courses]);

  /** Xóa khóa học khỏi DB và state. */
  const deleteCourse = useCallback(async (id: string) => {
    await api.deleteCourse(id);
    setCourses(prev => prev.filter(c => c.id !== id));
  }, []);

  /* ----------------------------- Giảng viên ----------------------------- */

  /** Thêm giảng viên mới. */
  const addInstructor = useCallback(async (instructor: Omit<Instructor, 'id'>) => {
    const created = await api.createInstructor(instructor);
    setInstructors(prev => [...prev, created]);
  }, []);

  /**
   * Cập nhật giảng viên (gộp dữ liệu cũ + thay đổi).
   * @throws Error nếu không tìm thấy giảng viên trong state.
   */
  const updateInstructor = useCallback(async (id: string, instructor: Partial<Instructor>) => {
    const existing = instructors.find(i => i.id === id);
    if (!existing) throw new Error('Không tìm thấy giảng viên');
    const { id: _id, ...rest } = { ...existing, ...instructor };
    const updated = await api.updateInstructor(id, rest);
    setInstructors(prev => prev.map(i => (i.id === id ? updated : i)));
  }, [instructors]);

  /** Xóa giảng viên (API trả lỗi nếu giảng viên còn khóa học). */
  const deleteInstructor = useCallback(async (id: string) => {
    await api.deleteInstructor(id);
    setInstructors(prev => prev.filter(i => i.id !== id));
  }, []);

  /**
   * Ghi nhớ (memoize) object value để component tiêu thụ context
   * không bị render lại khi AppProvider render mà dữ liệu không đổi.
   */
  const value = useMemo<AppContextType>(() => ({
    courses,
    instructors,
    reviews,
    enrollments,
    reviewVotes,
    currentUserId,
    isLoading,
    error,
    refresh: loadBootstrap,
    addReview,
    toggleReviewVote,
    moderateReview,
    addToCart,
    confirmEnrollment,
    getEnrollmentStatus,
    addCourse,
    updateCourse,
    deleteCourse,
    addInstructor,
    updateInstructor,
    deleteInstructor
  }), [
    courses, instructors, reviews, enrollments, reviewVotes, currentUserId, isLoading, error,
    loadBootstrap, addReview, toggleReviewVote, moderateReview, addToCart, confirmEnrollment,
    getEnrollmentStatus, addCourse, updateCourse, deleteCourse, addInstructor, updateInstructor, deleteInstructor
  ]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

/**
 * Hook truy cập AppContext.
 * @throws Error nếu dùng ngoài <AppProvider> (giúp phát hiện lỗi cấu hình sớm).
 */
// eslint-disable-next-line react-refresh/only-export-components
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};
