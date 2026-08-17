/** Định dạng mã đơn hàng, bản sao của utils/order_code.ts ở backend
 *  (ORDER_CODE_EXACT_RE). Giữ regex, mô tả và ví dụ trong cùng một chỗ để chúng
 *  không lệch nhau — backend cũng gom hai regex vào một file vì đúng lý do này.
 *
 *  Format do dữ liệu khoá lại chứ không phải cấu hình: mọi mã đã sinh, mọi nội
 *  dung chuyển khoản khách đã gõ đều theo nó, nên đổi format là một cuộc migrate
 *  chứ không phải một dòng sửa. */
export const ORDER_CODE_RE = /^ORD-\d{8}-[0-9A-F]{6}$/i

export const ORDER_CODE_FORMAT = 'ORD-YYYYMMDD-XXXXXX'

export const ORDER_CODE_EXAMPLE = 'ORD-20260817-5833CE'
