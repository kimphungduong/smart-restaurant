export function randomString(length: number = 8): string {
  // Math.random().toString(36) tạo ra chuỗi base-36
  // cắt bỏ "0." ở đầu nên dùng slice(2)
  return Math.random()
    .toString(36)
    .slice(2, 2 + length);
}
