/**
 * @file src/components/ReviewForm.tsx
 * @description Form học viên gửi đánh giá khóa học.
 */
import { useState } from 'react';
import { useApp } from '@/contexts/AppContext';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Star, Upload, X } from 'lucide-react';
import { toast } from 'sonner';

/** Giới hạn upload ảnh (đồng bộ với kiểm tra phía server). */
const MAX_IMAGES = 5;
const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2MB
const MIN_CONTENT_LENGTH = 10;
const MAX_CONTENT_LENGTH = 1000;

/**
 * Đọc file ảnh thành chuỗi base64 data URL (để gửi kèm JSON và hiển thị preview).
 * @param file File ảnh người dùng chọn.
 * @returns Promise trả về chuỗi "data:image/...;base64,...".
 */
const readFileAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

/** Props: id khóa học được đánh giá. */
interface ReviewFormProps {
  courseId: string;
}

/** Form gửi đánh giá: chọn số sao, nhập nội dung, đính kèm tối đa 5 ảnh. */
const ReviewForm = ({ courseId }: ReviewFormProps) => {
  const { addReview, currentUserId } = useApp();
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [content, setContent] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  /**
   * Xử lý chọn ảnh: kiểm tra số lượng (≤ 5), định dạng (image/*), dung lượng (≤ 2MB),
   * sau đó đọc song song các file hợp lệ thành base64 và thêm vào danh sách preview.
   */
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = ''; // cho phép chọn lại cùng một file sau khi xóa
    if (files.length === 0) return;

    if (images.length + files.length > MAX_IMAGES) {
      toast.error(`Tối đa ${MAX_IMAGES} hình ảnh`);
      return;
    }

    const validFiles = files.filter(file => {
      if (!file.type.startsWith('image/')) {
        toast.error(`"${file.name}" không phải định dạng ảnh`);
        return false;
      }
      if (file.size > MAX_IMAGE_SIZE) {
        toast.error(`"${file.name}" vượt quá 2MB`);
        return false;
      }
      return true;
    });

    try {
      const dataUrls = await Promise.all(validFiles.map(readFileAsDataUrl));
      setImages(prev => [...prev, ...dataUrls].slice(0, MAX_IMAGES));
    } catch {
      toast.error('Không thể đọc file ảnh');
    }
  };

  /** Xóa ảnh khỏi danh sách preview theo vị trí. */
  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  /**
   * Gửi đánh giá: kiểm tra đã chọn sao và nội dung ≥ 10 ký tự rồi gọi addReview.
   * Thành công → reset form; thất bại → hiển thị thông báo lỗi từ API.
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (rating === 0) {
      toast.error('Vui lòng chọn số sao đánh giá');
      return;
    }

    if (content.trim().length < MIN_CONTENT_LENGTH) {
      toast.error(`Nội dung tối thiểu ${MIN_CONTENT_LENGTH} ký tự`);
      return;
    }

    setIsSubmitting(true);

    try {
      await addReview({
        courseId,
        userId: currentUserId,
        userName: 'Học viên demo',
        userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Demo',
        rating,
        content: content.trim(),
        images
      });

      toast.success('Cảm ơn bạn đã gửi đánh giá!');
      setRating(0);
      setContent('');
      setImages([]);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Không thể gửi đánh giá';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-2">Đánh giá của bạn</label>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map(star => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoveredRating(star)}
              onMouseLeave={() => setHoveredRating(0)}
              className="transition-transform hover:scale-110"
            >
              <Star 
                className={`h-8 w-8 ${
                  star <= (hoveredRating || rating)
                    ? 'fill-warning text-warning' 
                    : 'text-muted-foreground'
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Chia sẻ cảm nhận</label>
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Chia sẻ trải nghiệm của bạn với khóa học..."
          rows={4}
          maxLength={MAX_CONTENT_LENGTH}
        />
        <p className="text-sm text-muted-foreground mt-1">
          {content.length}/{MAX_CONTENT_LENGTH} ký tự
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Ảnh minh họa (tùy chọn, tối đa 5)</label>
        <div className="space-y-4">
          {images.length < MAX_IMAGES && (
            <div className="relative">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                className="hidden"
                id="image-upload"
              />
              <label
                htmlFor="image-upload"
                className="flex items-center justify-center gap-2 border-2 border-dashed border-border rounded-lg p-4 cursor-pointer hover:border-primary transition-colors"
              >
                <Upload className="h-5 w-5" />
                <span>Tải ảnh lên</span>
              </label>
            </div>
          )}

          {images.length > 0 && (
            <div className="flex gap-2 flex-wrap">
              {images.map((img, idx) => (
                <div key={idx} className="relative">
                  <img 
                    src={img}
                    alt={`Preview ${idx + 1}`}
                    className="w-24 h-24 object-cover rounded-md"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Đang gửi...' : 'Gửi đánh giá'}
      </Button>
    </form>
  );
};

export default ReviewForm;
