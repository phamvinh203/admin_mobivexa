import { useEffect, useMemo } from 'react'

/** Object URL cho từng file đang chờ tải lên, thu hồi lại khi danh sách đổi hoặc
 *  component rời đi.
 *
 *  Tạo URL bằng `useMemo` chứ không phải `setState` trong effect: cách sau tạo
 *  thêm một vòng render và khiến lần render đầu trả về mảng rỗng — ảnh chớp một
 *  nhịp rồi mới hiện. Effect ở đây chỉ còn lo phần dọn dẹp.
 *
 *  Truyền vào một mảng ổn định về reference. Mảng rỗng nội tuyến (`[]`) là một
 *  mảng mới sau mỗi lần render, đủ để tạo lại toàn bộ URL liên tục. */
export function useObjectUrls(files: File[]): string[] {
  const urls = useMemo(() => files.map((file) => URL.createObjectURL(file)), [files])
  useEffect(() => () => urls.forEach((url) => URL.revokeObjectURL(url)), [urls])
  return urls
}
