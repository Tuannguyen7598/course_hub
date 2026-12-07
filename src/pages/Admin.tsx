/**
 * @file src/pages/Admin.tsx
 * @description Trang "/admin" — trung tâm quản trị (bản demo chưa có phân quyền đăng nhập).
 */
import { Link } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { ArrowLeft, GraduationCap } from 'lucide-react';
import CourseManagement from '@/components/admin/CourseManagement';
import InstructorManagement from '@/components/admin/InstructorManagement';
import ReviewModeration from '@/components/admin/ReviewModeration';

/** Trang quản trị gồm 3 tab: Khóa học, Giảng viên, Đánh giá. */
const Admin = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground">
                <ArrowLeft className="h-5 w-5" />
                Về danh sách khóa học
              </Link>
              <div className="h-6 w-px bg-border" />
              <div className="flex items-center gap-2">
                <GraduationCap className="h-6 w-6 text-primary" />
                <h1 className="text-xl font-bold">Trung tâm quản trị</h1>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="courses" className="w-full">
          <TabsList className="grid w-full grid-cols-3 max-w-md">
            <TabsTrigger value="courses">Khóa học</TabsTrigger>
            <TabsTrigger value="instructors">Giảng viên</TabsTrigger>
            <TabsTrigger value="reviews">Đánh giá</TabsTrigger>
          </TabsList>

          <TabsContent value="courses" className="mt-6">
            <CourseManagement />
          </TabsContent>

          <TabsContent value="instructors" className="mt-6">
            <InstructorManagement />
          </TabsContent>

          <TabsContent value="reviews" className="mt-6">
            <ReviewModeration />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Admin;
