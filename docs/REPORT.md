# BÁO CÁO THỰC TẬP CƠ SỞ SỐ 1

- **Mã số sinh viên:** ……………
- **Họ và tên:** ………………………………………..
- **Tên đề tài:** CourseHub – Nền tảng đăng ký khóa học trực tuyến

## Các chức năng (thuật toán) chính
1. Quản lý khóa học (tạo/sửa/xóa, theo dõi số lượng đăng ký)
2. Quản lý đánh giá & ghi danh học viên (thêm đánh giá, duyệt/ẩn đánh giá, xác nhận đăng ký)

---

## Chương I. Giới thiệu đề tài và công nghệ áp dụng

### 1.1. Giới thiệu đề tài
1. **Mục đích:**
   - Xây dựng hệ thống giúp các trung tâm đào tạo đăng tải khóa học, quản lý giảng viên và tiếp nhận đăng ký trực tuyến.
   - Hỗ trợ học viên tìm kiếm, lọc khóa học theo danh mục, trình độ, chi phí và đánh giá cộng đồng.
   - Chuẩn hóa quy trình phê duyệt đánh giá, theo dõi số chỗ trống và lưu lịch sử ghi danh.
2. **Nội dung:**
   - Giao diện người dùng cho phép duyệt danh sách khóa học, xem chi tiết, đọc đánh giá và đăng ký.
   - Trang quản trị hỗ trợ quản lý khóa học, giảng viên, kiểm duyệt đánh giá.
   - API backend cung cấp các dịch vụ CRUD, lưu dữ liệu vào MySQL thông qua Prisma.
3. **Kết quả:**
   - Hoàn thiện prototype CourseHub với bộ dữ liệu mẫu >100 khóa học và nhiều giảng viên.
   - Frontend (Vite + React) hoạt động song song với backend Express để đọc/ghi dữ liệu thật.
   - Hệ thống hỗ trợ cả dữ liệu mock nhằm demo khi API tạm thời ngưng hoạt động.

### 1.2. Công nghệ áp dụng
1. **Ngôn ngữ lập trình:** TypeScript cho cả frontend và backend.
2. **Ứng dụng / Framework:**
   - Vite + React + shadcn-ui cho giao diện.
   - Express + Prisma cho API REST.
   - TanStack Query, React Router để quản lý state và điều hướng.
3. **Hệ quản trị CSDL:** MySQL (có thể thay bằng PlanetScale / Supabase tương thích).
4. **Hệ điều hành:** Phát triển trên macOS, triển khai mục tiêu Linux server.
5. **Phần cứng, mạng:**
   - Máy phát triển: CPU ≥ 4 nhân, RAM ≥ 8GB, kết nối Internet ổn định.
   - Máy chủ: tối thiểu 2 vCPU, 4GB RAM, dung lượng SSD 40GB, băng thông 20Mbps.

---

## Chương II. Phân tích hệ thống

### 2.1. Khảo sát yêu cầu
- Người quản trị muốn dễ dàng cập nhật khóa học, giảng viên và theo dõi số lượng ghi danh.
- Học viên mong muốn giao diện tìm kiếm trực quan, lọc nhanh theo danh mục/trình độ/chi phí.
- Hệ thống cần cơ chế đánh giá, kiểm duyệt và bỏ phiếu hữu ích.
- An toàn dữ liệu: phân quyền cơ bản (học viên vs. admin), đảm bảo các thao tác CRUD chính xác.

### 2.2. Biểu đồ Use Case (mô tả + PlantUML)
- **Tác nhân Học viên:** xem danh sách, lọc khóa học, đăng ký, gửi đánh giá, bình chọn đánh giá, xem tình trạng ghi danh.
- **Tác nhân Quản trị viên:** quản lý khóa học, giảng viên, duyệt/ẩn đánh giá, xem thống kê ghi danh, quản lý nội dung hiển thị.
- **Hệ thống Email/Thông báo:** gửi thông báo xác nhận cho học viên, cảnh báo duyệt đánh giá cho admin.

```plantuml
@startuml
left to right direction
actor HocVien as HV
actor QuanTri as QT
rectangle CourseHub {
  usecase "Xem & lọc khóa học" as UC1
  usecase "Đăng ký / xác nhận ghi danh" as UC2
  usecase "Gửi đánh giá + bình chọn" as UC3
  usecase "Quản lý khóa học" as UC4
  usecase "Quản lý giảng viên" as UC5
  usecase "Kiểm duyệt đánh giá" as UC6
  usecase "Thông báo email" as UC7
}
HV --> UC1
HV --> UC2
HV --> UC3
QT --> UC4
QT --> UC5
QT --> UC6
usecase "Gửi thông báo" as UC7
UC2 --> UC7
UC6 --> UC7
note right of UC6
 Admin phê duyệt hoặc ẩn
 từng đánh giá dựa trên nội dung.
end note
@enduml
```

### 2.3. Kịch bản chính
1. Học viên truy cập CourseHub → lọc khóa học → xem chi tiết → thêm vào giỏ đăng ký → xác nhận.
2. Học viên đã học xong viết đánh giá, tải ảnh minh họa, gửi và nhận phản hồi.
3. Quản trị viên đăng nhập trang Admin → tạo khóa học mới (nhập syllabus, lịch học, học phí) → lưu.
4. Quản trị viên vào mục “Đánh giá” → duyệt/ẩn các bình luận vi phạm.

### 2.4. Biểu đồ tuần tự (Use Case Đăng ký) + PlantUML
- **Luồng chính:** Người học thêm khóa học vào giỏ, xác nhận, hệ thống cập nhật số chỗ và thông báo.
- **Ngoại lệ:** API trả lỗi (hết chỗ, phiên đăng nhập hết hạn) → thông báo thất bại, giữ nguyên trạng thái trước đó.

```plantuml
@startuml
actor HocVien
participant "UI CourseHub" as UI
participant "API Express" as API
database "MySQL" as DB

HocVien -> UI : Chọn khóa học\nnhấn \"Đăng ký\"
UI -> API : POST /api/enrollments/cart\n{courseId, userId}
API -> DB : INSERT Enrollment (status=CART)
DB --> API : OK
API --> UI : 201 Enrollment
UI -> HocVien : Thông báo \"Đã thêm vào giỏ\"

HocVien -> UI : Nhấn \"Xác nhận đăng ký\"
UI -> API : POST /api/enrollments/confirm
API -> DB : UPDATE Enrollment -> CONFIRMED\nUPDATE Course.enrolledSeats +1
DB --> API : OK
API --> UI : Enrollment + Course mới
UI -> HocVien : Toast \"Đăng ký thành công\"\nCập nhật nút trạng thái

alt Hết chỗ
 API --> UI : 400 Course Full
 UI -> HocVien : Hiện thông báo lỗi
end
@enduml
```

### 2.5. Biểu đồ hành động (tìm kiếm & đăng ký) + PlantUML

```plantuml
@startuml
start
:Mở trang CourseHub;
:Nhập từ khóa / chọn bộ lọc;
if (Có khóa học phù hợp?) then (Có)
  :Xem danh sách đã lọc;
  :Chọn khóa học -> xem chi tiết;
  if (Đã đăng ký?) then (Chưa)
    :Nhấn \"Đăng ký\" -> thêm vào giỏ;
    :Nhấn \"Xác nhận\" để chốt;
    :Nhận thông báo thành công;
  else (Rồi)
    :Hiển thị trạng thái \"Đã đăng ký\" và các tài nguyên bổ sung;
  endif
else (Không)
  :Hiện thông báo \"Không tìm thấy\" và gợi ý chỉnh bộ lọc;
endif
stop
@enduml
```

### 2.6. Lưu đồ (Thuật toán) – kiểm duyệt đánh giá + PlantUML

```plantuml
@startuml
start
:Yêu cầu cập nhật trạng thái review;
if (Người dùng là admin?) then (Không)
  :Trả lỗi 403 \"Không có quyền\";
  stop
else (Có)
  :Lấy review theo ID;
  if (Review tồn tại?) then (Không)
    :Trả lỗi 404 \"Không tìm thấy\" ;
    stop
  else (Có)
    :Cập nhật cột status (VISIBLE/HIDDEN);
    :Ghi log hoạt động và user thao tác;
    :Trả JSON review mới;
  endif
endif
stop
@enduml
```

---

> **Ghi chú nộp bài:** Đổi tên file thành `MaSV_HoTen_REPORT.md` trước khi gửi theo yêu cầu giảng viên.

---

## Chương III. Thiết kế hệ thống

### 3.1. Thiết kế giao diện và kịch bản cho các chức năng
1. **Thiết kế giao diện**
   - Trang chủ: layout 2 cột, thanh tìm kiếm nổi, bộ lọc danh mục/trình độ, cards khóa học hiển thị ảnh, danh mục, trình độ, mô tả ngắn, học phí và nút “Xem chi tiết”.
   - Trang chi tiết khóa học: ảnh hero, tabs “Tổng quan”, “Giáo trình”, “Giảng viên”, khối giá/ghế trống ở cột phải với nút đăng ký.
   - Trang Admin: tabs “Khóa học”, “Giảng viên”, “Đánh giá”; mỗi tab có bảng dữ liệu + dialog CRUD.
   - Form đánh giá: rating bằng icon sao, textarea tối đa 1000 ký tự, upload ảnh dạng thumbnail.
2. **Kịch bản giao diện**
   - Khi người dùng lọc, danh sách hiển thị ngay (search-as-you-type).
   - Dialog tạo khóa học bao gồm các trường Title, Description, Category, Level, Instructor, Fee, Seats, Duration, Schedule, Thumbnail, Syllabus (textarea).
   - Khi API lỗi, hiển thị banner cảnh báo nhưng vẫn render dữ liệu mẫu.

### 3.2. Thiết kế các lớp thực thể
1. **Thiết kế chi tiết các lớp (dịch từ Prisma schema)**

| Lớp | Thuộc tính chính | Mô tả |
| --- | --- | --- |
| `Instructor` | `id`, `name`, `bio`, `avatar`, `expertise` | Lưu hồ sơ giảng viên và lĩnh vực chuyên môn. |
| `Course` | `id`, `title`, `description`, `category`, `level`, `fee`, `totalSeats`, `enrolledSeats`, `syllabus`, `schedule`, `duration`, `thumbnail`, `instructorId` | Thông tin khóa học và cấu hình lịch học. |
| `Review` | `id`, `courseId`, `userId`, `userName`, `rating`, `content`, `images`, `createdAt`, `helpfulCount`, `status` | Đánh giá học viên và trạng thái hiển thị. |
| `Enrollment` | `id`, `courseId`, `userId`, `status`, `createdAt` | Lưu trạng thái shopping cart/confirmed của học viên. |
| `ReviewVote` | `id`, `reviewId`, `userId`, `value` | Theo dõi lượt bình chọn hữu ích. |

2. **Biểu đồ lớp (PlantUML)**

```plantuml
@startuml
class Instructor {
  +id: String
  +name: String
  +bio: String
  +avatar: String
  +expertise: Json
}

class Course {
  +id: String
  +title: String
  +category: String
  +level: String
  +fee: Float
  +totalSeats: Int
  +enrolledSeats: Int
  +syllabus: Json
  +schedule: String
  +duration: String
  +thumbnail: String
}

class Review {
  +id: String
  +rating: Int
  +content: String
  +helpfulCount: Int
  +status: ReviewStatus
}

class Enrollment {
  +id: String
  +status: EnrollmentStatus
  +createdAt: DateTime
}

class ReviewVote {
  +id: String
  +value: Int
}

Instructor "1" -- "0..*" Course
Course "1" -- "0..*" Review
Course "1" -- "0..*" Enrollment
Review "1" -- "0..*" ReviewVote
@enduml
```

### 3.3. Thiết kế cơ sở dữ liệu
1. **Thiết kế chi tiết bảng**

| Bảng | Khóa chính | Khóa ngoại | Ghi chú |
| --- | --- | --- | --- |
| `Instructor` | `id` | – | Lưu JSON expertise. |
| `Course` | `id` | `instructorId` → `Instructor` | Cascade khi xóa instructor. |
| `Review` | `id` | `courseId` → `Course` | Cascade khi xóa course. |
| `Enrollment` | `id` | `courseId` → `Course` | Chỉ cho phép userId + courseId duy nhất. |
| `ReviewVote` | `id` | `reviewId` → `Review` | Unique (`reviewId`, `userId`). |

2. **Lược đồ quan hệ (PlantUML ERD)**

```plantuml
@startuml
entity Instructor {
  *id : string
  --
  name : string
  bio : string
  avatar : string
  expertise : json
}

entity Course {
  *id : string
  --
  title : string
  category : string
  level : string
  fee : float
  totalSeats : int
  enrolledSeats : int
  syllabus : json
  schedule : string
  duration : string
  thumbnail : string
  instructorId : string
}

entity Review {
  *id : string
  courseId : string
  userId : string
  rating : int
  helpfulCount : int
  status : enum
}

entity Enrollment {
  *id : string
  courseId : string
  userId : string
  status : enum
}

entity ReviewVote {
  *id : string
  reviewId : string
  userId : string
  value : int
}

Instructor ||--o{ Course
Course ||--o{ Review
Course ||--o{ Enrollment
Review ||--o{ ReviewVote
@enduml
```

### 3.4. Biểu đồ tuần tự cho các chức năng khác
- **Use Case “Tạo khóa học mới”**

```plantuml
@startuml
actor Admin
participant "UI Admin" as UI
participant "API Express" as API
database MySQL

Admin -> UI : Nhập thông tin khóa học\nnhấn \"Lưu\"
UI -> API : POST /api/courses
API -> MySQL : INSERT Course\n+ validate instructorId
MySQL --> API : OK
API --> UI : JSON course mới
UI -> Admin : Toast \"Tạo thành công\" + refresh bảng
@enduml
```

### 3.5. Lưu đồ (Thuật toán) – xử lý bình chọn đánh giá

```plantuml
@startuml
start
:Nhận request toggle vote;
if (Đã tồn tại vote của user?) then (Có)
  :Xóa bản ghi vote;
  :Giảm helpfulCount -1;
else (Không)
  :Tạo vote mới (value = 1);
  :Tăng helpfulCount +1;
endif
:Trả kết quả {action, review};
stop
@enduml
```

### 3.6. Biểu đồ thành phần hệ thống

```plantuml
@startuml
node "Client Browser" {
  component "React App\n(Vite + shadcn)" as FE
}
node "Server" {
  component "Express API" as API
  component "Prisma ORM" as ORM
}
database "MySQL DB" as DB

FE --> API : REST/JSON
API --> ORM : Prisma Client
ORM --> DB : SQL
FE --> "DiceBear API" : tải avatar
@enduml
```

### 3.7. Biểu đồ triển khai (Deployment)

```plantuml
@startuml
node "Người dùng" {
  artifact "Trình duyệt\nChrome/Edge" as Browser
}

node "Hosting Frontend\n(Vercel / Netlify)" {
  artifact "CourseHub UI (static)" as Static
}

node "Server Backend\n(Docker / Railway)" {
  component "Express API Container"
}

node "Database Cluster\n(MySQL/PlanetScale)" {
  database "coursehub" as DB
}

Browser --> Static : HTTPS
Static --> "Express API Container" : Call API (HTTPS)
"Express API Container" --> DB : MySQL over TLS
@enduml
```

---

## Chương IV. Cài đặt ứng dụng

### 4.1. Yêu cầu hệ thống
#### 4.1.1. Yêu cầu phần cứng
- Máy phát triển: CPU ≥ Intel Core i5/AMD Ryzen 5, RAM 8GB, dung lượng trống ≥ 10GB.
- Máy chủ triển khai đề xuất: 2 vCPU, RAM 4GB, SSD 40GB, băng thông tối thiểu 20Mbps; có thể dùng dịch vụ Railway, Render hoặc VPS.

#### 4.1.2. Yêu cầu phần mềm
- Node.js ≥ 18, npm ≥ 9.
- MySQL 8.x hoặc dịch vụ tương thích (PlanetScale, Supabase MySQL).
- Git, Docker (tuỳ chọn nếu đóng gói container).
- Trình duyệt Chromium/Firefox để kiểm tra UI.

### 4.2. Kết quả cài đặt

#### 4.2.1. Trang chủ
- Chạy `npm run dev` để mở Vite dev server.
- Khi truy cập `http://localhost:5173`, trang chủ hiển thị banner giới thiệu, ô tìm kiếm, bộ lọc và danh sách nhiều khóa học kèm ảnh, danh mục, học phí VNĐ, trạng thái đăng ký.
- Khi API offline, banner cảnh báo xuất hiện nhưng dữ liệu mẫu vẫn hiển thị để demo.

#### 4.2.2. Chức năng 1: Quản lý khóa học (Admin → tab “Khóa học”)
- `npm run server:dev` khởi động API Express; sau đó vào `http://localhost:5173/admin`.
- Bảng liệt kê khóa học (tiêu đề, danh mục, trình độ, học phí, ghế trống) và các nút chỉnh sửa/xoá.
- Nút “Thêm khóa học” mở dialog có validate trường bắt buộc. Sau khi lưu, toast “Tạo thành công” và bảng cập nhật ngay nhờ React Query + state context.
- API endpoints sử dụng: `POST /api/courses`, `PUT /api/courses/:id`, `DELETE /api/courses/:id`.

#### 4.2.2. Chức năng 2: Quản lý đánh giá
- Tab “Đánh giá” trong Admin hiển thị bảng review, rating, nội dung, trạng thái.
- Nút “Hiển thị/Ẩn” gọi `PATCH /api/reviews/:id/moderate` và cập nhật danh sách.
- Người dùng cuối ở trang khóa học có thể gửi đánh giá (form rating, nội dung, upload ảnh), gọi `POST /api/reviews`.
- Toggle “Hữu ích” gọi `POST /api/reviews/:id/vote` theo thuật toán ở mục 3.5.

### 4.2.3. Chương trình nguồn (Thuật toán chính)

```typescript
// Ví dụ: xác nhận ghi danh (trích từ Express API)
app.post('/api/enrollments/confirm', async (req, res) => {
  const { courseId, userId } = req.body;
  try {
    const enrollment = await prisma.enrollment.findFirst({ where: { courseId, userId } });
    if (!enrollment) return res.status(404).json({ message: 'Không tìm thấy ghi danh' });

    const result = await prisma.$transaction(async (tx) => {
      const updatedEnrollment = await tx.enrollment.update({
        where: { id: enrollment.id },
        data: { status: 'CONFIRMED' }
      });
      const updatedCourse = await tx.course.update({
        where: { id: courseId },
        data: { enrolledSeats: { increment: 1 } }
      });
      return { enrollment: updatedEnrollment, course: updatedCourse };
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Không thể xác nhận đăng ký' });
  }
});
```

```tsx
// Ví dụ: xử lý đăng ký từ phía React (CourseDetail.tsx)
const handleEnroll = async () => {
  setIsProcessing(true);
  try {
    if (enrollmentStatus === 'none') {
      await addToCart(course.id); // gọi API và cập nhật context
      toast.success('Đã thêm vào giỏ đăng ký!');
    } else if (enrollmentStatus === 'cart') {
      await confirmEnrollment(course.id);
      toast.success('Đăng ký thành công! 🎉');
    }
  } catch (error) {
    toast.error(error instanceof Error ? error.message : 'Không thể xử lý yêu cầu');
  } finally {
    setIsProcessing(false);
  }
};
```
