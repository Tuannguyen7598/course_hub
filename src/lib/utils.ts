import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Gộp className Tailwind có điều kiện và loại bỏ class xung đột.
 * Ví dụ: cn('p-2', isActive && 'bg-primary', 'p-4') → 'bg-primary p-4'.
 * - clsx: nối class theo điều kiện; twMerge: giữ class Tailwind đứng sau khi trùng nhóm.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
