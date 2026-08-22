/** Nhãn + màu của một trạng thái. Mỗi miền (tồn kho, đơn hàng, thanh toán) khai
 *  một bảng `Record<TrạngThái, StatusTone>` làm nguồn sự thật cho nhãn và màu. */
export interface StatusTone {
  label: string
  color: string
}

/** Style chip dùng chung cho mọi trạng thái nhiều mức: nền và viền pha loãng từ
 *  chính màu trạng thái (1A ≈ 10%, 40 ≈ 25% alpha) nên chỉ cần đổi màu ở bảng
 *  meta là chip đổi theo, không phải sửa style ở từng nơi. */
/** Tra bảng meta có phòng hờ. Backend thêm một giá trị enum mà FE chưa biết thì
 *  `META[status]` trả undefined và `.label` ném TypeError — trắng nguyên trang thay
 *  vì chỉ hiển thị xấu một cái chip. Rơi về mã trạng thái với màu trung tính. */
export function lookupTone<T extends string>(meta: Record<T, StatusTone>, status: T): StatusTone {
  return meta[status] ?? { label: String(status), color: '#556066' }
}

export function chipTone(tone: StatusTone) {
  return {
    bgcolor: `${tone.color}1A`,
    color: tone.color,
    fontWeight: 600,
    border: `1px solid ${tone.color}40`,
  }
}
