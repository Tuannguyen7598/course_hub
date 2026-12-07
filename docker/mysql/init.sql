-- Shadow database cho Prisma (khai báo trong prisma/schema.prisma)
CREATE DATABASE IF NOT EXISTS prisma_migrate_shadow_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
GRANT ALL PRIVILEGES ON prisma_migrate_shadow_db.* TO 'coursehub_user'@'%';
FLUSH PRIVILEGES;
