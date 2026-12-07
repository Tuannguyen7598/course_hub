/**
 * @file src/pages/CourseDetail.tsx
 * @description Trang "/course/:id" — chi tiết khóa học và quy trình đăng ký 2 bước.
 */
import { useParams, Link } from 'react-router-dom';
import { useState } from 'react';
import { useApp } from '@/contexts/AppContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Users, Clock, Calendar, GraduationCap } from 'lucide-react';
import RatingSummary from '@/components/RatingSummary';
import ReviewList from '@/components/ReviewList';
import SimilarCourses from '@/components/SimilarCourses';
import { toast } from 'sonner';

/**
 * Trang chi tiết khóa học: thông tin, giáo trình, giảng viên, đánh giá,
 * khóa học tương tự và khung đăng ký (sidebar).
 */
const CourseDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { courses, instructors, addToCart, confirmEnrollment, getEnrollmentStatus, isLoading } = useApp();
  const [isProcessing, setIsProcessing] = useState(false);
  
  const course = courses.find(c => c.id === id);
  const instructor = course ? instructors.find(i => i.id === course.instructorId) : null;
  const enrollmentStatus = course ? getEnrollmentStatus(course.id) : 'none';

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Đang tải thông tin khóa học...</p>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Không tìm thấy khóa học</h2>
          <Link to="/">
            <Button>Về trang chủ</Button>
          </Link>
        </div>
      </div>
    );
  }

  const availableSeats = course.totalSeats - course.enrolledSeats;

  /**
   * Xử lý nút đăng ký theo máy trạng thái 3 bước:
   *   'none'  → gọi addToCart        → 'cart'
   *   'cart'  → gọi confirmEnrollment → 'confirmed' (nút bị vô hiệu hóa)
   * Lỗi từ API (ví dụ "Lớp đã đủ chỗ") được hiển thị bằng toast.
   */
  const handleEnroll = async () => {
    setIsProcessing(true);
    try {
      if (enrollmentStatus === 'none') {
        await addToCart(course.id);
        toast.success('Đã thêm vào giỏ đăng ký!');
      } else if (enrollmentStatus === 'cart') {
        await confirmEnrollment(course.id);
        toast.success('Đăng ký thành công! 🎉');
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Không thể xử lý yêu cầu';
      toast.error(message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-5 w-5" />
            Về danh sách khóa học
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="mb-6">
              <img 
                src={course.thumbnail} 
                alt={course.title}
                className="w-full h-64 object-cover rounded-lg shadow-lg"
              />
            </div>

            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="overview">Tổng quan</TabsTrigger>
                <TabsTrigger value="syllabus">Giáo trình</TabsTrigger>
                <TabsTrigger value="instructor">Giảng viên</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Giới thiệu khóa học</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground leading-relaxed">{course.description}</p>
                  </CardContent>
                </Card>

                <RatingSummary courseId={course.id} />
                <ReviewList courseId={course.id} />
              </TabsContent>

              <TabsContent value="syllabus">
                <Card>
                  <CardHeader>
                    <CardTitle>Nội dung chi tiết</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {course.syllabus.map((item, index) => (
                        <li key={index} className="flex items-start gap-3">
                          <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-medium">
                            {index + 1}
                          </span>
                          <span className="text-muted-foreground">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="instructor">
                {instructor && (
                  <Card>
                    <CardContent className="pt-6">
                      <div className="flex items-start gap-4">
                        <img 
                          src={instructor.avatar} 
                          alt={instructor.name}
                          className="w-20 h-20 rounded-full"
                        />
                        <div className="flex-1">
                          <h3 className="text-xl font-bold mb-2">{instructor.name}</h3>
                          <p className="text-muted-foreground mb-4">{instructor.bio}</p>
                          <div className="flex flex-wrap gap-2">
                            {instructor.expertise.map(skill => (
                              <Badge key={skill} variant="secondary">{skill}</Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            </Tabs>

            <div className="mt-8">
              <SimilarCourses currentCourseId={course.id} category={course.category} />
            </div>
          </div>

          <div className="lg:col-span-1">
            <Card className="sticky top-24 shadow-xl">
              <CardHeader>
                <CardTitle className="text-2xl">{course.title}</CardTitle>
                <div className="flex gap-2 mt-2">
                  <Badge>{course.category}</Badge>
                  <Badge variant="outline">{course.level}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between py-3 border-b">
                  <span className="text-muted-foreground">Học phí</span>
                  <span className="text-3xl font-bold text-primary">
                    {course.fee.toLocaleString('vi-VN')} ₫
                  </span>
                </div>

                <div className="space-y-3 py-3">
                  <div className="flex items-center gap-3">
                    <Users className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Chỗ còn trống</p>
                      <p className="font-medium">{availableSeats} / {course.totalSeats}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Clock className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Thời lượng</p>
                      <p className="font-medium">{course.duration}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Lịch học</p>
                      <p className="font-medium">{course.schedule}</p>
                    </div>
                  </div>
                </div>

                {/* Nút đăng ký: nhãn thay đổi theo trạng thái ghi danh và số chỗ còn lại */}
                {enrollmentStatus === 'confirmed' ? (
                  <Button className="w-full" size="lg" disabled>
                    <GraduationCap className="mr-2 h-5 w-5" />
                    Đã đăng ký
                  </Button>
                ) : (
                  <Button 
                    className="w-full" 
                    size="lg"
                    onClick={handleEnroll}
                    disabled={availableSeats === 0 || isProcessing}
                  >
                    {availableSeats === 0
                      ? 'Lớp đã đủ'
                      : enrollmentStatus === 'cart'
                        ? isProcessing ? 'Đang xác nhận...' : 'Xác nhận đăng ký'
                        : isProcessing ? 'Đang thêm...' : 'Đăng ký ngay'}
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CourseDetail;
