-- Nới các cột văn bản dài từ VARCHAR(191) sang TEXT:
--   Review.content cho phép tới 1000 ký tự ở giao diện; mô tả, bio, URL ảnh có thể dài hơn 191 ký tự.
-- Thêm index Enrollment.userId cho truy vấn /api/bootstrap.

-- AlterTable
ALTER TABLE `Instructor` MODIFY `bio` TEXT NOT NULL,
    MODIFY `avatar` TEXT NOT NULL;

-- AlterTable
ALTER TABLE `Course` MODIFY `description` TEXT NOT NULL,
    MODIFY `thumbnail` TEXT NOT NULL;

-- AlterTable
ALTER TABLE `Review` MODIFY `userAvatar` TEXT NOT NULL,
    MODIFY `content` TEXT NOT NULL;

-- CreateIndex
CREATE INDEX `Enrollment_userId_idx` ON `Enrollment`(`userId`);

