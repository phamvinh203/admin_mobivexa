/** `<input type="datetime-local">` đọc/ghi giờ theo múi giờ LOCAL của trình duyệt,
 *  không mang offset — khác hẳn `scheduledAt` mà API cần (ISO 8601 có múi giờ,
 *  api-contract.md Mục 0). Hai hàm dưới đây là điểm chuyển đổi DUY NHẤT, để không
 *  nơi nào tự ghép chuỗi giờ tay rồi lệch múi giờ với server. */

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

/** ISO UTC từ API → giá trị hiển thị đúng giờ local cho input. */
export function isoToDatetimeLocal(iso: string | null | undefined): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** Giá trị input (local, không offset) → ISO UTC gửi lên API. `new Date(value)`
 *  diễn giải chuỗi không offset theo giờ LOCAL của trình duyệt (đúng ý người dùng
 *  vừa chọn), `.toISOString()` quy đổi sang UTC kèm `Z`. */
export function datetimeLocalToIso(value: string): string | null {
  if (!value) return null
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return null
  return d.toISOString()
}

/** Giá trị `min` cho input hẹn lịch — hiện tại theo giờ local, dùng để chặn chọn
 *  quá khứ ngay trên UI (BE vẫn là nguồn chặn thật qua BR-blog-008). */
export function nowAsDatetimeLocal(): string {
  return isoToDatetimeLocal(new Date().toISOString())
}

/** Giá trị mặc định gợi ý cho ô "Hẹn lịch xuất bản" — hiện tại + 1 giờ, KHÔNG
 *  phải "bây giờ" (RVW-027): mặc định đúng bằng `min` khiến bấm "Hẹn lịch" gần
 *  như ngay lập tức làm bài công khai, dễ nhầm với "Xuất bản ngay". Admin vẫn
 *  tự sửa lại giờ nếu muốn hẹn sát hơn hoặc xa hơn. */
export function defaultScheduleAtDatetimeLocal(): string {
  return isoToDatetimeLocal(new Date(Date.now() + 60 * 60 * 1000).toISOString())
}
