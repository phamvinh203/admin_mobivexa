/** Chèn transform vào URL Cloudinary để tải đúng cỡ cần hiển thị.
 *
 *  Ảnh đánh giá được backend upload nguyên bản (không transform như avatar), nên
 *  một tấm ảnh điện thoại vài MB đang bị tải full chỉ để vẽ ô 72px. Nhân đôi
 *  kích thước cho màn retina; `f_auto,q_auto` để Cloudinary tự chọn định dạng và
 *  mức nén. Derivative được sinh và cache ở CDN nên không cần đổi gì ở backend.
 *
 *  URL không phải Cloudinary thì trả nguyên vẹn — không có '/upload/' để thay. */
export function thumbUrl(url: string, size: number): string {
  return url.replace('/upload/', `/upload/w_${size * 2},h_${size * 2},c_fill,f_auto,q_auto/`)
}
