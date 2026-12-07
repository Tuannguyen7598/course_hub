/**
 * @file src/components/admin/ReviewModeration.tsx
 * @description Tab "Đánh giá" trong trang quản trị — kiểm duyệt đánh giá học viên.
 */
import { useMemo, useState } from 'react';
import { useApp } from '@/contexts/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Eye, EyeOff, Star } from 'lucide-react';
import { toast } from 'sonner';

/**
 * Màn hình kiểm duyệt: liệt kê TẤT CẢ đánh giá (kể cả đã ẩn) và cho phép ẩn/hiện từng đánh giá.
 * Thuật toán kiểm duyệt: admin đọc nội dung → nếu vi phạm thì chuyển status 'visible' → 'hidden';
 * đánh giá ẩn bị loại khỏi trang chi tiết và khỏi điểm trung bình (RatingSummary).
 */
const ReviewModeration = () => {
  const { reviews, courses, moderateReview, isLoading } = useApp();
  const [processingId, setProcessingId] = useState<string | null>(null);

  /** Gọi API đổi trạng thái đánh giá và báo kết quả bằng toast. */
  const handleModerate = async (reviewId: string, status: 'visible' | 'hidden') => {
    setProcessingId(reviewId);
    try {
      await moderateReview(reviewId, status);
      toast.success(status === 'visible' ? 'Đã hiển thị đánh giá' : 'Đã ẩn đánh giá');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Không thể cập nhật trạng thái';
      toast.error(message);
    } finally {
      setProcessingId(null);
    }
  };

  /** Bảng tra courseId → tiêu đề, tránh duyệt mảng khóa học cho mỗi dòng đánh giá. */
  const courseTitleById = useMemo(() => new Map(courses.map(c => [c.id, c.title])), [courses]);
  const getCourseTitle = (courseId: string) => courseTitleById.get(courseId) || 'Khóa học không xác định';

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">Đang tải danh sách đánh giá...</CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Kiểm duyệt đánh giá</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Khóa học</TableHead>
              <TableHead>Học viên</TableHead>
              <TableHead>Đánh giá</TableHead>
              <TableHead>Nội dung</TableHead>
              <TableHead>Ngày</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead>Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reviews.map(review => (
              <TableRow key={review.id}>
                <TableCell className="font-medium">{getCourseTitle(review.courseId)}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <img 
                      src={review.userAvatar} 
                      alt={review.userName}
                      className="w-8 h-8 rounded-full"
                    />
                    <span>{review.userName}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-warning text-warning" />
                    <span>{review.rating}</span>
                  </div>
                </TableCell>
                <TableCell className="max-w-xs truncate">{review.content}</TableCell>
                <TableCell>
                  {new Date(review.createdAt).toLocaleDateString('vi-VN')}
                </TableCell>
                <TableCell>
                  <Badge variant={review.status === 'visible' ? 'default' : 'secondary'}>
                    {review.status === 'visible' ? 'Hiển thị' : 'Đã ẩn'}
                  </Badge>
                </TableCell>
                <TableCell>
                  {review.status === 'visible' ? (
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleModerate(review.id, 'hidden')}
                      disabled={processingId === review.id}
                    >
                      <EyeOff className="h-4 w-4 mr-2" />
                      Ẩn
                    </Button>
                  ) : (
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleModerate(review.id, 'visible')}
                      disabled={processingId === review.id}
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      Hiển thị
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {reviews.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            Chưa có đánh giá nào cần kiểm duyệt.
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ReviewModeration;
