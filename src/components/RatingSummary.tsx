/**
 * @file src/components/RatingSummary.tsx
 * @description Thẻ tổng hợp điểm trung bình và biểu đồ phân bố số sao của khóa học.
 */
import { useMemo } from 'react';
import { useApp } from '@/contexts/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Star } from 'lucide-react';

/** Props: id khóa học cần tổng hợp đánh giá. */
interface RatingSummaryProps {
  courseId: string;
}

/**
 * Tổng hợp điểm đánh giá của một khóa học.
 * Thuật toán (một lượt duyệt O(n)):
 *  - Chỉ tính các đánh giá có status = 'visible' (đánh giá bị admin ẩn bị loại).
 *  - Cộng dồn tổng điểm và đếm số đánh giá theo từng mức sao 1–5.
 *  - Điểm trung bình = tổng điểm / số đánh giá; phần trăm mỗi mức = số lượng / tổng * 100.
 */
const RatingSummary = ({ courseId }: RatingSummaryProps) => {
  const { reviews } = useApp();

  const { totalReviews, averageRating, ratingCounts } = useMemo(() => {
    const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let total = 0;
    let sum = 0;
    for (const r of reviews) {
      if (r.courseId !== courseId || r.status !== 'visible') continue;
      total += 1;
      sum += r.rating;
      counts[r.rating] = (counts[r.rating] ?? 0) + 1;
    }
    return {
      totalReviews: total,
      averageRating: total > 0 ? sum / total : 0,
      ratingCounts: [5, 4, 3, 2, 1].map(star => ({
        star,
        count: counts[star],
        percentage: total > 0 ? (counts[star] / total) * 100 : 0
      }))
    };
  }, [reviews, courseId]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Đánh giá học viên</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col items-center justify-center text-center">
            <div className="text-5xl font-bold text-primary mb-2">
              {averageRating.toFixed(1)}
            </div>
            <div className="flex items-center gap-1 mb-2">
              {[1, 2, 3, 4, 5].map(star => (
                <Star 
                  key={star}
                  className={`h-5 w-5 ${
                    star <= Math.round(averageRating) 
                      ? 'fill-warning text-warning' 
                      : 'text-muted-foreground'
                  }`}
                />
              ))}
            </div>
            <p className="text-muted-foreground">{totalReviews} đánh giá</p>
          </div>

          <div className="space-y-2">
            {ratingCounts.map(({ star, count, percentage }) => (
              <div key={star} className="flex items-center gap-3">
                <span className="text-sm font-medium w-8">{star}★</span>
                <Progress value={percentage} className="flex-1" />
                <span className="text-sm text-muted-foreground w-8 text-right">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default RatingSummary;
