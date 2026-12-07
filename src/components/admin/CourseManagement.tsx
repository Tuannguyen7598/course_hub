/**
 * @file src/components/admin/CourseManagement.tsx
 * @description Tab "Khóa học" trong trang quản trị — CRUD khóa học.
 */
import { useState } from 'react';
import { useApp } from '@/contexts/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Pencil, Trash2, Plus } from 'lucide-react';
import { toast } from 'sonner';

/** Giá trị mặc định của form; syllabus lưu dạng chuỗi nhiều dòng để nhập trong Textarea. */
const EMPTY_FORM = {
  title: '',
  description: '',
  category: '',
  level: 'Cơ bản',
  instructorId: '',
  fee: 0,
  totalSeats: 20,
  syllabus: '',
  schedule: '',
  duration: '',
  thumbnail: ''
};

/** Đổi chuỗi người dùng nhập thành số; trả về 0 nếu ô trống/không hợp lệ (tránh NaN). */
const toNumber = (value: string) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
};

/**
 * Màn hình quản lý khóa học: bảng danh sách + dialog thêm/sửa + xóa.
 * Dùng chung một form cho cả "thêm" và "sửa", phân biệt bằng state `editingCourse`.
 */
const CourseManagement = () => {
  const { courses, instructors, addCourse, updateCourse, deleteCourse, isLoading } = useApp();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  /** id khóa học đang sửa; null = đang ở chế độ thêm mới. */
  const [editingCourse, setEditingCourse] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  /** id khóa học đang bị xóa (để khóa nút trong lúc chờ API). */
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [formData, setFormData] = useState(EMPTY_FORM);

  /** Đưa form về trạng thái rỗng và thoát chế độ sửa. */
  const resetForm = () => {
    setFormData(EMPTY_FORM);
    setEditingCourse(null);
  };

  /** Nạp dữ liệu khóa học vào form và mở dialog ở chế độ sửa. */
  const handleEdit = (courseId: string) => {
    const course = courses.find(c => c.id === courseId);
    if (course) {
      setFormData({
        title: course.title,
        description: course.description,
        category: course.category,
        level: course.level,
        instructorId: course.instructorId,
        fee: course.fee,
        totalSeats: course.totalSeats,
        syllabus: course.syllabus.join('\n'),
        schedule: course.schedule,
        duration: course.duration,
        thumbnail: course.thumbnail
      });
      setEditingCourse(courseId);
      setIsDialogOpen(true);
    }
  };

  /**
   * Lưu form: kiểm tra trường bắt buộc, tách giáo trình theo dòng rồi gọi API thêm/sửa.
   * Khi sửa KHÔNG gửi enrolledSeats để giữ nguyên số học viên đã đăng ký
   * (bản cũ gửi enrolledSeats = 0 làm mất dữ liệu ghi danh).
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.description.trim() || !formData.category.trim() || !formData.instructorId) {
      toast.error('Vui lòng điền đầy đủ thông tin bắt buộc');
      return;
    }

    const courseData = {
      ...formData,
      syllabus: formData.syllabus.split('\n').map(s => s.trim()).filter(Boolean)
    };

    setIsSaving(true);
    try {
      if (editingCourse) {
        await updateCourse(editingCourse, courseData);
        toast.success('Cập nhật khóa học thành công');
      } else {
        await addCourse({ ...courseData, enrolledSeats: 0 });
        toast.success('Tạo khóa học thành công');
      }
      setIsDialogOpen(false);
      resetForm();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Không thể lưu khóa học';
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  };

  /** Xóa khóa học sau khi người dùng xác nhận (các đánh giá/ghi danh liên quan bị xóa theo). */
  const handleDelete = async (courseId: string) => {
    if (!window.confirm('Bạn chắc chắn muốn xóa khóa học này?')) {
      return;
    }

    setProcessingId(courseId);
    try {
      await deleteCourse(courseId);
      toast.success('Đã xóa khóa học');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Không thể xóa khóa học';
      toast.error(message);
    } finally {
      setProcessingId(null);
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">Đang tải danh sách khóa học...</CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Quản lý khóa học</CardTitle>
          <Dialog open={isDialogOpen} onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) resetForm();
          }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Thêm khóa học
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingCourse ? 'Chỉnh sửa khóa học' : 'Thêm khóa học mới'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Tiêu đề *</label>
                  <Input
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Mô tả *</label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Danh mục *</label>
                    <Input
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium">Trình độ *</label>
                    <Select value={formData.level} onValueChange={(v) => setFormData({ ...formData, level: v })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Cơ bản">Cơ bản</SelectItem>
                        <SelectItem value="Trung cấp">Trung cấp</SelectItem>
                        <SelectItem value="Nâng cao">Nâng cao</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium">Giảng viên *</label>
                  <Select value={formData.instructorId} onValueChange={(v) => setFormData({ ...formData, instructorId: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn giảng viên" />
                    </SelectTrigger>
                    <SelectContent>
                      {instructors.map(instructor => (
                        <SelectItem key={instructor.id} value={instructor.id}>
                          {instructor.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Học phí (VNĐ)</label>
                    <Input
                      type="number"
                      value={formData.fee}
                      min={0}
                      onChange={(e) => setFormData({ ...formData, fee: toNumber(e.target.value) })}
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium">Số chỗ tối đa</label>
                    <Input
                      type="number"
                      value={formData.totalSeats}
                      min={1}
                      onChange={(e) => setFormData({ ...formData, totalSeats: Math.floor(toNumber(e.target.value)) })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Thời lượng</label>
                    <Input
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                      placeholder="Ví dụ: 6 tuần"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium">Lịch học</label>
                    <Input
                      value={formData.schedule}
                      onChange={(e) => setFormData({ ...formData, schedule: e.target.value })}
                      placeholder="Ví dụ: Tối Thứ 2 & Thứ 5, 19:00"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium">Ảnh minh họa (URL)</label>
                  <Input
                    value={formData.thumbnail}
                    onChange={(e) => setFormData({ ...formData, thumbnail: e.target.value })}
                    placeholder="https://..."
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Giáo trình (mỗi dòng một mục)</label>
                  <Textarea
                    value={formData.syllabus}
                    onChange={(e) => setFormData({ ...formData, syllabus: e.target.value })}
                    rows={5}
                    placeholder="Tuần 1: Làm quen&#10;Tuần 2: Bài tập thực hành"
                  />
                </div>

                <div className="flex gap-2">
                  <Button type="submit" disabled={isSaving}>
                    {isSaving ? 'Đang lưu...' : editingCourse ? 'Cập nhật' : 'Tạo mới'} khóa học
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Hủy
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Khóa học</TableHead>
              <TableHead>Danh mục</TableHead>
              <TableHead>Trình độ</TableHead>
              <TableHead>Học phí</TableHead>
              <TableHead>Số chỗ</TableHead>
              <TableHead>Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {courses.map(course => (
              <TableRow key={course.id}>
                <TableCell className="font-medium">{course.title}</TableCell>
                <TableCell><Badge variant="secondary">{course.category}</Badge></TableCell>
                <TableCell><Badge variant="outline">{course.level}</Badge></TableCell>
                <TableCell>{course.fee.toLocaleString('vi-VN')} ₫</TableCell>
                <TableCell>{course.enrolledSeats}/{course.totalSeats}</TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => handleEdit(course.id)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(course.id)}
                      disabled={processingId === course.id}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default CourseManagement;
