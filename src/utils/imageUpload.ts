export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const ALLOWED_IMAGE_ACCEPT = ALLOWED_IMAGE_TYPES.join(',')
export const MAX_IMAGE_MB = 5

const ALLOWED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp']

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) return 'Chỉ chấp nhận ảnh JPG, PNG, WebP'
  // Backend (upload.middleware) đòi cả MIME lẫn phần mở rộng. File .jfif — thứ Chrome
  // trên Windows tạo ra khi lưu nhiều ảnh JPEG — có type 'image/jpeg' nên lọt qua
  // `accept` lẫn kiểm tra MIME, tải lên xong mới bị trả 400. Chặn tại chỗ cho nhanh.
  const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase()
  if (!ALLOWED_IMAGE_EXTENSIONS.includes(ext)) return 'Tên tệp phải kết thúc bằng .jpg, .jpeg, .png hoặc .webp'
  if (file.size > MAX_IMAGE_MB * 1024 * 1024) return `Ảnh không được vượt quá ${MAX_IMAGE_MB}MB`
  return null
}
