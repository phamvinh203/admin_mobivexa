export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const ALLOWED_IMAGE_ACCEPT = ALLOWED_IMAGE_TYPES.join(',')
export const MAX_IMAGE_MB = 5

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) return 'Chỉ chấp nhận ảnh JPG, PNG, WebP'
  if (file.size > MAX_IMAGE_MB * 1024 * 1024) return `Ảnh không được vượt quá ${MAX_IMAGE_MB}MB`
  return null
}
