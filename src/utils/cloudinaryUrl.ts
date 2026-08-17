/** Chèn transform vào URL Cloudinary để tải đúng cỡ cần hiển thị.
 *
 *  `uploadEntityImage` ở backend lưu ảnh nguyên bản (không resize như avatar),
 *  nên mọi ô thumbnail trong admin đang kéo về ảnh gốc vài MB để vẽ vài chục
 *  pixel. Nhân đôi kích thước cho màn retina; `f_auto,q_auto` để Cloudinary tự
 *  chọn định dạng và mức nén. Derivative được sinh và cache ở CDN nên không phải
 *  đổi gì ở backend hay upload lại ảnh cũ.
 *
 *  `c_fill` khớp với `objectFit: 'cover'` mà các ô ảnh đang dùng — cắt giống
 *  hệt, chỉ khác là cắt ở CDN thay vì cắt trong trình duyệt sau khi đã tải về.
 *  Truyền `height` cho ô không vuông (banner 64×36) để khỏi bị cắt hai lần.
 *
 *  URL không phải Cloudinary thì trả nguyên vẹn — không có '/upload/' để thay. */
export function thumbUrl(url: string, width: number, height: number = width): string {
  return url.replace('/upload/', `/upload/w_${width * 2},h_${height * 2},c_fill,f_auto,q_auto/`)
}
