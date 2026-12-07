/**
 * @file src/lib/mockData.ts
 * @description Khai báo kiểu dữ liệu nghiệp vụ dùng chung cho frontend và dữ liệu mẫu.
 *  - Các interface (Instructor, Course, Review, Enrollment) là "hợp đồng" dữ liệu giữa
 *    frontend và API (khớp với các mapper trong server/lib/mappers.ts).
 *  - Dữ liệu mẫu (mockInstructors, mockCourses, mockReviews) được dùng ở 2 nơi:
 *      1. prisma/seed.ts nạp vào MySQL.
 *      2. AppContext dùng làm dữ liệu dự phòng khi không kết nối được API (chế độ offline).
 */

/** Giảng viên — tương ứng bảng `Instructor`. */
export interface Instructor {
  id: string;
  name: string;
  bio: string;
  avatar: string;
  expertise: string[];
}

/** Khóa học — tương ứng bảng `Course`. `fee` tính bằng VNĐ; còn trống = totalSeats - enrolledSeats. */
export interface Course {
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
}

/** Đánh giá của học viên — tương ứng bảng `Review`. `images` là danh sách URL/base64 data URL. */
export interface Review {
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
}

/** Ghi danh — tương ứng bảng `Enrollment`. 'cart' = trong giỏ, 'confirmed' = đã xác nhận. */
export interface Enrollment {
  id: string;
  courseId: string;
  userId: string;
  status: 'cart' | 'confirmed';
  createdAt: string;
}

/** Bộ kỹ năng mẫu để sinh tự động giảng viên. */
const expertisePresets = [
  ['React', 'TypeScript', 'TailwindCSS'],
  ['Node.js', 'NestJS', 'GraphQL'],
  ['Python', 'Machine Learning', 'TensorFlow'],
  ['UI/UX', 'Figma', 'Design System'],
  ['DevOps', 'AWS', 'Kubernetes'],
  ['SQL', 'Data Warehouse', 'Power BI']
];

const mentorNames = ['Trung', 'Hải', 'Phương', 'Lâm', 'Tú', 'Vy', 'Uyên', 'Duy', 'Nhung', 'Khôi', 'Minh', 'Lan'];

/** 2 giảng viên viết tay (id '1', '2') dùng cho các khóa học gốc. */
const baseInstructors: Instructor[] = [
  {
    id: '1',
    name: 'TS. Nguyễn Minh Khoa',
    bio: 'Chuyên gia phát triển web với hơn 15 năm xây ứng dụng doanh nghiệp và mentoring đội ngũ frontend.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Khoa',
    expertise: ['React', 'TypeScript', 'Node.js']
  },
  {
    id: '2',
    name: 'ThS. Lê Khánh Hà',
    bio: 'Giảng viên AI với nền tảng nghiên cứu thị giác máy tính, từng dẫn dắt nhiều dự án học máy cho startup.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Ha',
    expertise: ['Python', 'TensorFlow', 'PyTorch']
  }
];

/** Sinh tự động 12 giảng viên, avatar lấy từ API ngoài DiceBear theo seed. */
const generatedInstructors: Instructor[] = Array.from({ length: 12 }, (_, index) => {
  const profile = expertisePresets[index % expertisePresets.length];
  return {
    id: `inst-auto-${index + 1}`,
    name: `Chuyên gia ${mentorNames[index % mentorNames.length]}`,
    bio: `Hơn ${5 + (index % 6)} năm giảng dạy và tư vấn dự án ${profile[0]} cho doanh nghiệp tại Việt Nam.`,
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=Mentor${index + 3}`,
    expertise: profile
  };
});

/** Toàn bộ giảng viên mẫu (14 người). */
export const mockInstructors: Instructor[] = [...baseInstructors, ...generatedInstructors];

/** Các khóa học viết tay với nội dung chi tiết; ảnh thumbnail lấy từ Unsplash. */
const baseCourses: Course[] = [
  {
    id: '1',
    title: 'React & TypeScript chuyên sâu',
    description: 'Làm chủ kiến trúc React hiện đại, tối ưu hiệu năng và tổ chức dự án TypeScript theo chuẩn doanh nghiệp.',
    category: 'Lập trình Web',
    level: 'Nâng cao',
    instructorId: '1',
    fee: 3990000,
    totalSeats: 30,
    enrolledSeats: 22,
    syllabus: [
      'Tuần 1: TypeScript nâng cao & mẫu thiết kế',
      'Tuần 2: Hooks tùy biến và Context API',
      'Tuần 3: Tối ưu hiệu năng & phân tách module',
      'Tuần 4: Testing + CI/CD',
      'Tuần 5: Triển khai và giám sát'
    ],
    schedule: 'Tối Thứ 2 & Thứ 4, 19:00 - 21:00',
    duration: '5 tuần',
    thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800'
  },
  {
    id: '2',
    title: 'Nền tảng Machine Learning',
    description: 'Thực hành xây dựng mô hình ML bằng Python, scikit-learn và quy trình đánh giá chuẩn.',
    category: 'Khoa học dữ liệu',
    level: 'Cơ bản',
    instructorId: '2',
    fee: 4290000,
    totalSeats: 25,
    enrolledSeats: 18,
    syllabus: [
      'Tuần 1: Tổng quan & tiền xử lý dữ liệu',
      'Tuần 2: Học có giám sát',
      'Tuần 3: Học không giám sát',
      'Tuần 4: Đánh giá mô hình',
      'Tuần 5: Dự án cuối khóa'
    ],
    schedule: 'Tối Thứ 3 & Thứ 6, 20:00 - 22:00',
    duration: '5 tuần',
    thumbnail: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=800'
  },
  {
    id: '3',
    title: 'Full-Stack Web thực chiến',
    description: 'Xây dựng ứng dụng hoàn chỉnh từ frontend React tới backend Node.js và triển khai cloud.',
    category: 'Lập trình Web',
    level: 'Trung cấp',
    instructorId: '1',
    fee: 5150000,
    totalSeats: 20,
    enrolledSeats: 15,
    syllabus: [
      'Tuần 1-2: Frontend với React & Vite',
      'Tuần 3-4: API Node.js + Prisma',
      'Tuần 5-6: Thiết kế CSDL & bảo mật',
      'Tuần 7-8: Triển khai & logging',
      'Tuần 9-10: Dự án cuối khóa'
    ],
    schedule: 'Tối Thứ 2,4,6 - 19:00 đến 21:00',
    duration: '10 tuần',
    thumbnail: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800'
  },
  {
    id: '4',
    title: 'Python phân tích dữ liệu',
    description: 'Thành thạo pandas, trực quan hóa và kể chuyện dữ liệu phục vụ ra quyết định.',
    category: 'Khoa học dữ liệu',
    level: 'Trung cấp',
    instructorId: '2',
    fee: 3650000,
    totalSeats: 30,
    enrolledSeats: 25,
    syllabus: [
      'Tuần 1: Python căn bản cho phân tích',
      'Tuần 2: Làm sạch & biến đổi dữ liệu',
      'Tuần 3: Trực quan hóa với Matplotlib',
      'Tuần 4: Phân tích thống kê',
      'Tuần 5: Case study thực tế'
    ],
    schedule: 'Sáng Thứ 7 & Chủ nhật, 09:00 - 11:30',
    duration: '5 tuần',
    thumbnail: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800'
  },
  {
    id: '5',
    title: 'UI/UX Design Masterclass',
    description: 'Nắm vững quy trình nghiên cứu người dùng, wireframe và thiết kế hệ thống UI nhất quán.',
    category: 'Thiết kế',
    level: 'Cơ bản',
    instructorId: '1',
    fee: 3290000,
    totalSeats: 25,
    enrolledSeats: 20,
    syllabus: [
      'Tuần 1: Nguyên lý thiết kế',
      'Tuần 2: Nghiên cứu người dùng',
      'Tuần 3: Wireframe & prototype',
      'Tuần 4: Thiết kế giao diện',
      'Tuần 5: Xây dựng portfolio'
    ],
    schedule: 'Tối Thứ 4 & Thứ 6, 18:30 - 20:30',
    duration: '5 tuần',
    thumbnail: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800'
  },
  {
    id: '6',
    title: 'DevOps & Cloud thực tế',
    description: 'Thực hành dựng pipeline CI/CD, container và triển khai ứng dụng trên AWS.',
    category: 'DevOps & Cloud',
    level: 'Nâng cao',
    instructorId: '2',
    fee: 4890000,
    totalSeats: 20,
    enrolledSeats: 12,
    syllabus: [
      'Tuần 1: Tổng quan DevOps',
      'Tuần 2: Docker & Container',
      'Tuần 3: Kubernetes cơ bản',
      'Tuần 4: Dịch vụ AWS chủ chốt',
      'Tuần 5: Thiết lập CI/CD'
    ],
    schedule: 'Tối Thứ 3 & Thứ 5, 20:00 - 22:00',
    duration: '5 tuần',
    thumbnail: 'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=800'
  }
];

/** Cấu hình danh mục (tên, mô-đun, ảnh) để sinh khóa học tự động. */
const categoryConfigs = [
  {
    name: 'Lập trình Web',
    prefix: 'Dự án React thực chiến',
    focus: 'xây dựng giao diện hiện đại với React, TypeScript và Tailwind',
    modules: ['Quản lý state nâng cao', 'Tích hợp API thực tế', 'SSR/SSG với Next.js', 'Testing & chất lượng mã', 'Tối ưu UI/UX cho mobile'],
    thumbnail: 'https://images.unsplash.com/photo-1505682634904-d7c58664a00d?w=800'
  },
  {
    name: 'Khoa học dữ liệu',
    prefix: 'Phân tích dữ liệu chuyên sâu',
    focus: 'xử lý dữ liệu lớn, trực quan hóa và kể chuyện số liệu thuyết phục',
    modules: ['Tiền xử lý nâng cao', 'Feature Engineering', 'ML Pipeline', 'Dashboard tương tác', 'Triển khai mô hình'],
    thumbnail: 'https://images.unsplash.com/photo-1543286386-713bdd548da4?w=800'
  },
  {
    name: 'Thiết kế',
    prefix: 'Thiết kế sản phẩm lấy người dùng làm trung tâm',
    focus: 'nghiên cứu, prototype và xây dựng hệ thống thiết kế thống nhất',
    modules: ['User Journey', 'Wireframe tốc độ cao', 'Thiết kế hệ thống', 'Thiết kế chuyển động', 'Kiểm thử người dùng'],
    thumbnail: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=800'
  },
  {
    name: 'DevOps & Cloud',
    prefix: 'Vận hành đám mây hiện đại',
    focus: 'chuẩn hóa CI/CD, bảo mật và tối ưu hạ tầng trên cloud',
    modules: ['IaC với Terraform', 'Giám sát Prometheus', 'Bảo mật pipeline', 'Serverless & event-driven', 'Tối ưu chi phí cloud'],
    thumbnail: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800'
  },
  {
    name: 'Kinh doanh số',
    prefix: 'Chiến lược Digital Marketing',
    focus: 'xây dựng chiến dịch dữ liệu hoá, tăng trưởng bền vững',
    modules: ['Phễu chuyển đổi', 'Automation marketing', 'Tối ưu nội dung', 'Phân tích đa kênh', 'Lập kế hoạch Growth'],
    thumbnail: 'https://images.unsplash.com/photo-1454165205744-3b78555e5572?w=800'
  },
  {
    name: 'Product Management',
    prefix: 'Quản lý sản phẩm thực chiến',
    focus: 'làm việc với đội đa chức năng và ra quyết định dựa trên dữ liệu',
    modules: ['Nghiên cứu thị trường', 'Ưu tiên tính năng', 'Thiết lập KPI', 'Lộ trình sản phẩm', 'Ra mắt & đo lường'],
    thumbnail: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=800'
  }
];

const levelOptions = ['Cơ bản', 'Trung cấp', 'Nâng cao'];
const scheduleOptions = [
  'Tối Thứ 2 & Thứ 5, 19:00 - 21:00',
  'Tối Thứ 3 & Thứ 6, 20:00 - 22:00',
  'Sáng Thứ 7 & Chủ nhật, 09:00 - 11:30',
  'Chiều Thứ 7, 14:00 - 17:00',
  'Tối Thứ 4 & Thứ 6, 18:30 - 20:30'
];
const durationOptions = ['4 tuần', '5 tuần', '6 tuần', '8 tuần', '10 tuần'];

/**
 * Sinh tự động 100 khóa học bằng cách xoay vòng (index % n) qua danh mục, trình độ,
 * giảng viên, lịch học, thời lượng → dữ liệu đa dạng nhưng tất định (mỗi lần build giống nhau).
 */
const generatedCourses: Course[] = Array.from({ length: 100 }, (_, index) => {
  const config = categoryConfigs[index % categoryConfigs.length];
  const level = levelOptions[index % levelOptions.length];
  const instructor = mockInstructors[(index + 2) % mockInstructors.length];
  const totalSeats = 24 + (index % 8) * 4;
  const enrolledSeats = Math.min(totalSeats - 2, 10 + (index % 9) * 2);
  const syllabus = Array.from({ length: 5 }, (_, week) => `Tuần ${week + 1}: ${config.modules[(week + index) % config.modules.length]}`);
  const levelIndex = levelOptions.indexOf(level);

  return {
    id: `auto-course-${index + 1}`,
    title: `${config.prefix} #${index + 7}`,
    description: `Khóa học giúp bạn ${config.focus}, phù hợp cho học viên trình độ ${level.toLowerCase()}.`,
    category: config.name,
    level,
    instructorId: instructor.id,
    fee: 2490000 + (index % 10) * 180000 + levelIndex * 350000,
    totalSeats,
    enrolledSeats,
    syllabus,
    schedule: scheduleOptions[index % scheduleOptions.length],
    duration: durationOptions[index % durationOptions.length],
    thumbnail: `${config.thumbnail}&sig=${index + 5}`
  };
});

/** Toàn bộ khóa học mẫu (khóa học gốc + 100 khóa sinh tự động). */
export const mockCourses: Course[] = [...baseCourses, ...generatedCourses];

/** Đánh giá mẫu cho một số khóa học (trạng thái mặc định 'visible'). */
export const mockReviews: Review[] = [
  {
    id: '1',
    courseId: '1',
    userId: 'hv1',
    userName: 'Anh Quân',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=AnQuan',
    rating: 5,
    content: 'Giảng viên giải thích rõ ràng, phần thực hành React Hooks và tối ưu performance cực kỳ hữu ích.',
    images: [],
    createdAt: '2024-02-15T10:00:00.000Z',
    helpfulCount: 12,
    status: 'visible'
  },
  {
    id: '2',
    courseId: '2',
    userId: 'hv2',
    userName: 'Thu Hà',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=HaThu',
    rating: 4,
    content: 'Nội dung bám sát thực tế, phần bài tập phân loại dữ liệu giúp mình tự tin áp dụng vào công việc.',
    images: ['https://images.unsplash.com/photo-1545239351-1141bd82e8a6?w=400'],
    createdAt: '2024-02-18T14:30:00.000Z',
    helpfulCount: 5,
    status: 'visible'
  },
  {
    id: '3',
    courseId: '3',
    userId: 'hv3',
    userName: 'Đức Lộc',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=DucLoc',
    rating: 5,
    content: 'Từ frontend tới backend đều có ví dụ thực tế. Nhờ khóa học mà đội mình triển khai dự án nhanh hơn.',
    images: ['https://images.unsplash.com/photo-1517433456452-f9633a875f6f?w=400'],
    createdAt: '2024-02-20T09:15:00.000Z',
    helpfulCount: 8,
    status: 'visible'
  },
  {
    id: '4',
    courseId: '4',
    userId: 'hv4',
    userName: 'Bảo Trâm',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=TramBao',
    rating: 3,
    content: 'Mình mong có thêm phần thống kê nâng cao. Tuy nhiên trainer hỗ trợ rất nhiệt tình.',
    images: [],
    createdAt: '2024-02-22T11:45:00.000Z',
    helpfulCount: 2,
    status: 'visible'
  }
];
