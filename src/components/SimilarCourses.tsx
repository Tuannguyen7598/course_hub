/**
 * @file src/components/SimilarCourses.tsx
 * @description Khối "Khóa học cùng chủ đề" ở cuối trang chi tiết khóa học.
 */
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '@/contexts/AppContext';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

/** Props: khóa học đang xem (để loại trừ) và danh mục cần gợi ý. */
interface SimilarCoursesProps {
  currentCourseId: string;
  category: string;
}

/**
 * Gợi ý khóa học tương tự.
 * Thuật toán: lọc các khóa học cùng danh mục, khác khóa hiện tại, lấy tối đa 3 khóa đầu tiên.
 * Không render gì nếu không có khóa phù hợp.
 */
const SimilarCourses = ({ currentCourseId, category }: SimilarCoursesProps) => {
  const { courses, instructors } = useApp();

  const similarCourses = useMemo(
    () => courses.filter(c => c.id !== currentCourseId && c.category === category).slice(0, 3),
    [courses, currentCourseId, category]
  );

  if (similarCourses.length === 0) return null;

  /** Tìm giảng viên theo id (chỉ 3 khóa nên duyệt mảng là đủ). */
  const getInstructor = (instructorId: string) =>
    instructors.find(i => i.id === instructorId);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Khóa học cùng chủ đề</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {similarCourses.map(course => {
          const instructor = getInstructor(course.instructorId);
          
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
                  <Badge variant="secondary" className="w-fit mb-2">{course.category}</Badge>
                  <CardTitle className="line-clamp-2 text-lg">{course.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                    {course.description}
                  </p>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <img 
                      src={instructor?.avatar} 
                      alt={instructor?.name}
                      className="w-5 h-5 rounded-full"
                    />
                    <span className="text-xs">{instructor?.name}</span>
                  </div>
                </CardContent>
                <CardFooter className="flex justify-between items-center">
                  <span className="text-xl font-bold text-primary">
                    {course.fee.toLocaleString('vi-VN')} ₫
                  </span>
                  <Button size="sm">Xem khóa học</Button>
                </CardFooter>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default SimilarCourses;
