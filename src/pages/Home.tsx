/**
 * @file src/pages/Home.tsx
 * @description Trang chủ "/" — tìm kiếm và lọc khóa học.
 */
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "@/contexts/AppContext";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Users, Clock, GraduationCap } from "lucide-react";

/** Danh sách trình độ cố định dùng cho bộ lọc. */
const LEVELS = ["Cơ bản", "Trung cấp", "Nâng cao"];

/**
 * Trang chủ: hiển thị lưới khóa học kèm ô tìm kiếm và bộ lọc danh mục / trình độ.
 * Toàn bộ việc lọc thực hiện phía client trên dữ liệu đã tải từ AppContext.
 */
const Home = () => {
  const { courses, instructors, isLoading, error, refresh } = useApp();
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [levelFilter, setLevelFilter] = useState("all");

  /** Danh mục duy nhất, sinh động từ dữ liệu khóa học (Set loại trùng). */
  const categories = useMemo(
    () => Array.from(new Set(courses.map((c) => c.category))),
    [courses]
  );

  /**
   * Thuật toán lọc khóa học: giữ lại khóa học thỏa đồng thời 3 điều kiện
   *  1. Tiêu đề hoặc mô tả chứa từ khóa (không phân biệt hoa thường).
   *  2. Đúng danh mục (hoặc "all").
   *  3. Đúng trình độ (hoặc "all").
   * useMemo: chỉ tính lại khi dữ liệu hoặc bộ lọc thay đổi (>100 khóa học).
   */
  const filteredCourses = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();
    return courses.filter((course) => {
      const matchesSearch =
        !keyword ||
        course.title.toLowerCase().includes(keyword) ||
        course.description.toLowerCase().includes(keyword);
      const matchesCategory =
        categoryFilter === "all" || course.category === categoryFilter;
      const matchesLevel = levelFilter === "all" || course.level === levelFilter;
      return matchesSearch && matchesCategory && matchesLevel;
    });
  }, [courses, searchTerm, categoryFilter, levelFilter]);

  /** Bảng tra instructorId → Instructor để tra cứu O(1) khi render từng thẻ. */
  const instructorById = useMemo(
    () => new Map(instructors.map((i) => [i.id, i])),
    [instructors]
  );

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <GraduationCap className="h-12 w-12 text-primary animate-bounce" />
        <p className="text-muted-foreground">Đang tải danh sách khóa học...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <GraduationCap className="h-8 w-8 text-primary" />
              <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
                CourseHub
              </h1>
            </Link>
            <Link to="/admin">
              <Button variant="outline">Admin Page</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Cảnh báo khi đang dùng dữ liệu mẫu do không kết nối được API */}
        {error && (
          <div className="mb-6 rounded-lg border border-destructive/30 bg-destructive/10 p-4">
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="font-semibold text-destructive">{error}</p>
                <p className="text-sm text-destructive/80">Vui lòng khởi động API server và thử lại để đồng bộ dữ liệu thật.</p>
              </div>
              <Button variant="destructive" onClick={refresh}>
                Thử tải lại
              </Button>
            </div>
          </div>
        )}

        <div className="mb-12 text-center">
          <h2 className="text-4xl font-bold mb-4">
            Achieve your career goals with CourseHub
          </h2>
          <p className="text-muted-foreground text-lg">
            Subscribe to build job-ready skills from world-class institutions.
          </p>
        </div>

        <div className="mb-8 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Tìm kiếm khóa học..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-12 text-lg"
            />
          </div>

          <div className="flex gap-4 flex-wrap">
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Danh mục" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả danh mục</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={levelFilter} onValueChange={setLevelFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Trình độ" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả trình độ</SelectItem>
                {LEVELS.map((level) => (
                  <SelectItem key={level} value={level}>
                    {level}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Lưới thẻ khóa học; số chỗ còn trống = totalSeats - enrolledSeats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => {
            const instructor = instructorById.get(course.instructorId);
            const availableSeats = course.totalSeats - course.enrolledSeats;

            return (
              <Link key={course.id} to={`/course/${course.id}`}>
                <Card className="h-full hover:shadow-lg transition-all hover:-translate-y-1 cursor-pointer">
                  <div className="aspect-video overflow-hidden rounded-t-lg">
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      className="w-full h-full object-cover hover:scale-105 transition-transform"
                    />
                  </div>
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <Badge variant="secondary">{course.category}</Badge>
                      <Badge variant="outline">{course.level}</Badge>
                    </div>
                    <CardTitle className="line-clamp-2">
                      {course.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground text-sm line-clamp-2 mb-4">
                      {course.description}
                    </p>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                      <img
                        src={instructor?.avatar}
                        alt={instructor?.name}
                        className="w-6 h-6 rounded-full"
                      />
                      <span>{instructor?.name}</span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {course.duration}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        Còn {availableSeats} chỗ
                      </span>
                    </div>
                  </CardContent>
                  <CardFooter className="flex justify-between items-center">
                    <span className="text-2xl font-bold text-primary">
                      {course.fee.toLocaleString("vi-VN")} ₫
                    </span>
                    <Button>Xem chi tiết</Button>
                  </CardFooter>
                </Card>
              </Link>
            );
          })}
        </div>

        {filteredCourses.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">
              Không tìm thấy khóa học phù hợp bộ lọc.
            </p>
          </div>
        )}
      </main>
    </div>
  );
};

export default Home;
