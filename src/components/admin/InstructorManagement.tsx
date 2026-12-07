/**
 * @file src/components/admin/InstructorManagement.tsx
 * @description Tab "Giảng viên" trong trang quản trị — CRUD giảng viên.
 */
import { useState } from 'react';
import { useApp } from '@/contexts/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Pencil, Trash2, Plus } from 'lucide-react';
import { toast } from 'sonner';

/**
 * Màn hình quản lý giảng viên: bảng danh sách + dialog thêm/sửa + xóa.
 * Chuyên môn nhập dạng chuỗi ngăn cách dấu phẩy, được tách thành mảng trước khi gửi API.
 */
const InstructorManagement = () => {
  const { instructors, addInstructor, updateInstructor, deleteInstructor, isLoading } = useApp();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingInstructor, setEditingInstructor] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    bio: '',
    avatar: '',
    expertise: ''
  });

  /** Đưa form về trạng thái rỗng và thoát chế độ sửa. */
  const resetForm = () => {
    setFormData({
      name: '',
      bio: '',
      avatar: '',
      expertise: ''
    });
    setEditingInstructor(null);
  };

  /** Nạp dữ liệu giảng viên vào form và mở dialog ở chế độ sửa. */
  const handleEdit = (instructorId: string) => {
    const instructor = instructors.find(i => i.id === instructorId);
    if (instructor) {
      setFormData({
        name: instructor.name,
        bio: instructor.bio,
        avatar: instructor.avatar,
        expertise: instructor.expertise.join(', ')
      });
      setEditingInstructor(instructorId);
      setIsDialogOpen(true);
    }
  };

  /**
   * Lưu form: kiểm tra họ tên + giới thiệu, tách chuỗi chuyên môn thành mảng rồi gọi API.
   * Nếu để trống avatar, server tự sinh ảnh từ DiceBear.
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.bio) {
      toast.error('Vui lòng điền đầy đủ thông tin bắt buộc');
      return;
    }

    const instructorData = {
      ...formData,
      expertise: formData.expertise.split(',').map(s => s.trim()).filter(s => s)
    };

    setIsSaving(true);
    try {
      if (editingInstructor) {
        await updateInstructor(editingInstructor, instructorData);
        toast.success('Cập nhật giảng viên thành công');
      } else {
        await addInstructor(instructorData);
        toast.success('Thêm giảng viên thành công');
      }
      setIsDialogOpen(false);
      resetForm();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Không thể lưu giảng viên';
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  };

  /** Xóa giảng viên sau khi xác nhận; API trả lỗi nếu giảng viên còn phụ trách khóa học. */
  const handleDelete = async (instructorId: string) => {
    if (!window.confirm('Bạn chắc chắn muốn xóa giảng viên này?')) {
      return;
    }

    setProcessingId(instructorId);
    try {
      await deleteInstructor(instructorId);
      toast.success('Đã xóa giảng viên');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Không thể xóa giảng viên';
      toast.error(message);
    } finally {
      setProcessingId(null);
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">Đang tải danh sách giảng viên...</CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Quản lý giảng viên</CardTitle>
          <Dialog open={isDialogOpen} onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) resetForm();
          }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Thêm giảng viên
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>{editingInstructor ? 'Chỉnh sửa giảng viên' : 'Thêm giảng viên mới'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Họ tên *</label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Giới thiệu *</label>
                  <Textarea
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    rows={3}
                    required
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Ảnh đại diện (URL)</label>
                  <Input
                    value={formData.avatar}
                    onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
                    placeholder="https://... (để trống để tự sinh ảnh đại diện)"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Chuyên môn (ngăn cách bởi dấu phẩy)</label>
                  <Input
                    value={formData.expertise}
                    onChange={(e) => setFormData({ ...formData, expertise: e.target.value })}
                    placeholder="React, TypeScript, Node.js"
                  />
                </div>

                <div className="flex gap-2">
                  <Button type="submit" disabled={isSaving}>
                    {isSaving ? 'Đang lưu...' : editingInstructor ? 'Cập nhật' : 'Tạo mới'} giảng viên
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
              <TableHead>Họ tên</TableHead>
              <TableHead>Giới thiệu</TableHead>
              <TableHead>Chuyên môn</TableHead>
              <TableHead>Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {instructors.map(instructor => (
              <TableRow key={instructor.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <img 
                      src={instructor.avatar} 
                      alt={instructor.name}
                      className="w-10 h-10 rounded-full"
                    />
                    <span className="font-medium">{instructor.name}</span>
                  </div>
                </TableCell>
                <TableCell className="max-w-md truncate">{instructor.bio}</TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {instructor.expertise.map(skill => (
                      <Badge key={skill} variant="secondary" className="text-xs">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => handleEdit(instructor.id)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(instructor.id)}
                      disabled={processingId === instructor.id}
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

export default InstructorManagement;
