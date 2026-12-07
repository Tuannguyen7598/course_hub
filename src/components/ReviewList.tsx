/**
 * @file src/components/ReviewList.tsx
 * @description Khu vực đánh giá trong trang chi tiết khóa học.
 */
import { useMemo, useState } from 'react';
import { useApp } from '@/contexts/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Star, ThumbsUp, Image as ImageIcon } from 'lucide-react';
import ReviewForm from './ReviewForm';
import { toast } from 'sonner';

/** Số đánh giá hiển thị trên mỗi trang. */
const ITEMS_PER_PAGE = 5;

/** Props: id khóa học cần hiển thị đánh giá. */
interface ReviewListProps {
  courseId: string;
}

/**
 * Danh sách đánh giá của một khóa học: form gửi đánh giá, bộ lọc, sắp xếp, phân trang
 * và nút bình chọn "Hữu ích".
 */
const ReviewList = ({ courseId }: ReviewListProps) => {
  const { reviews, reviewVotes, toggleReviewVote } = useApp();
  const [starFilter, setStarFilter] = useState<string>('all');
  const [hasImageFilter, setHasImageFilter] = useState(false);
  const [sortBy, setSortBy] = useState<'newest' | 'helpful'>('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [pendingVoteId, setPendingVoteId] = useState<string | null>(null);

  /**
   * Thuật toán lọc + sắp xếp đánh giá:
   *  1. Chỉ lấy đánh giá của khóa học hiện tại và đang 'visible'.
   *  2. Lọc theo số sao (nếu chọn) và theo "có ảnh" (nếu bật).
   *  3. Sắp xếp: 'newest' theo createdAt giảm dần; 'helpful' theo helpfulCount giảm dần.
   */
  const filteredReviews = useMemo(() => {
    const star = starFilter === 'all' ? null : Number(starFilter);
    return reviews
      .filter(r =>
        r.courseId === courseId &&
        r.status === 'visible' &&
        (star === null || r.rating === star) &&
        (!hasImageFilter || r.images.length > 0)
      )
      .sort((a, b) =>
        sortBy === 'helpful'
          ? b.helpfulCount - a.helpfulCount
          : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }, [reviews, courseId, starFilter, hasImageFilter, sortBy]);

  // Phân trang: kẹp trang hiện tại trong [1, totalPages] để không rơi vào trang rỗng
  // khi bộ lọc làm giảm số đánh giá.
  const totalPages = Math.max(1, Math.ceil(filteredReviews.length / ITEMS_PER_PAGE));
  const page = Math.min(currentPage, totalPages);
  const paginatedReviews = filteredReviews.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  /** Tập reviewId người dùng đã vote, tra cứu O(1). */
  const votedIds = useMemo(() => new Set(reviewVotes.map(v => v.reviewId)), [reviewVotes]);
  const hasVoted = (reviewId: string) => votedIds.has(reviewId);

  /** Đổi bộ lọc thì quay về trang 1. */
  const resetPage = () => setCurrentPage(1);

  /** Bật/tắt bình chọn "Hữu ích"; khóa nút của review đó trong lúc chờ API. */
  const handleVote = async (reviewId: string) => {
    setPendingVoteId(reviewId);
    try {
      await toggleReviewVote(reviewId);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Không thể cập nhật lượt bình chọn';
      toast.error(message);
    } finally {
      setPendingVoteId(null);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Đánh giá học viên</CardTitle>
        </CardHeader>
        <CardContent>
          <ReviewForm courseId={courseId} />
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-4 items-center">
        <Select value={starFilter} onValueChange={(v) => { setStarFilter(v); resetPage(); }}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Tất cả sao" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả sao</SelectItem>
            {[5, 4, 3, 2, 1].map(star => (
              <SelectItem key={star} value={star.toString()}>{star} sao</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button 
          variant={hasImageFilter ? 'default' : 'outline'}
          onClick={() => { setHasImageFilter(!hasImageFilter); resetPage(); }}
          size="sm"
        >
          <ImageIcon className="h-4 w-4 mr-2" />
          Có ảnh
        </Button>

        <Select value={sortBy} onValueChange={(v) => { setSortBy(v as 'newest' | 'helpful'); resetPage(); }}>
          <SelectTrigger className="w-[150px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Mới nhất</SelectItem>
            <SelectItem value="helpful">Hữu ích nhất</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        {paginatedReviews.map(review => (
          <Card key={review.id}>
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <img 
                  src={review.userAvatar} 
                  alt={review.userName}
                  className="w-12 h-12 rounded-full"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="font-semibold">{review.userName}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(review.createdAt).toLocaleDateString('vi-VN')}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map(star => (
                        <Star 
                          key={star}
                          className={`h-4 w-4 ${
                            star <= review.rating 
                              ? 'fill-warning text-warning' 
                              : 'text-muted-foreground'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <p className="text-muted-foreground mb-4">{review.content}</p>

                  {review.images.length > 0 && (
                    <div className="flex gap-2 mb-4 flex-wrap">
                      {review.images.map((img, idx) => (
                        <img 
                          key={idx}
                          src={img}
                          alt={`Ảnh đánh giá ${idx + 1}`}
                          className="w-24 h-24 object-cover rounded-md"
                        />
                      ))}
                    </div>
                  )}

                  <Button
                    variant={hasVoted(review.id) ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => handleVote(review.id)}
                    disabled={pendingVoteId === review.id}
                  >
                    <ThumbsUp className="h-4 w-4 mr-2" />
                    Hữu ích ({review.helpfulCount})
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <Button
            variant="outline"
            onClick={() => setCurrentPage(Math.max(1, page - 1))}
            disabled={page === 1}
          >
            Trang trước
          </Button>
          <span className="flex items-center px-4">
            Trang {page} / {totalPages}
          </span>
          <Button
            variant="outline"
            onClick={() => setCurrentPage(Math.min(totalPages, page + 1))}
            disabled={page === totalPages}
          >
            Trang sau
          </Button>
        </div>
      )}

      {filteredReviews.length === 0 && (
        <div className="text-center py-8">
          <p className="text-muted-foreground">Chưa có đánh giá phù hợp với bộ lọc hiện tại.</p>
        </div>
      )}
    </div>
  );
};

export default ReviewList;
