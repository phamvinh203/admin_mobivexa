import { useEffect, useRef, useState } from 'react'

/** Object URL cho từng file đang chờ tải lên, thu hồi lại khi file rời danh sách
 *  hoặc khi component rời đi.
 *
 *  URL tạo ngay trong lúc render chứ không phải trong effect: làm trong effect
 *  thì mất thêm một vòng render và lần vẽ đầu trả về mảng rỗng — ảnh chớp một
 *  nhịp rồi mới hiện.
 *
 *  Nhưng render có thể chạy hai lần dưới StrictMode, nên cache theo chính File:
 *  lượt render thứ hai dùng lại URL đã tạo thay vì sinh thêm một bộ nữa rồi bỏ
 *  rơi không ai thu hồi. Cache theo File cũng có nghĩa thêm/bớt một ảnh chỉ tạo
 *  hoặc thu hồi đúng ảnh đó — các ảnh còn lại giữ nguyên URL nên trình duyệt
 *  không phải tải và vẽ lại.
 *
 *  Nhờ cache mà mảng truyền vào không cần ổn định về reference nữa: mảng rỗng
 *  nội tuyến (`[]`) mỗi render vẫn không tạo thêm URL nào. */
export function useObjectUrls(files: File[]): string[] {
  // useState chứ không phải useRef: cache phải đọc được ngay trong lúc render,
  // mà đọc `.current` khi render là thứ quy tắc react-hooks/refs chặn — có lý do,
  // vì ref không kích hoạt render lại. Ở đây cache chỉ là bộ nhớ đệm tra theo
  // File nên không cần kích hoạt gì; useState với hàm khởi tạo cho đúng một Map
  // ổn định qua mọi lần render mà không phạm quy tắc.
  const [cache] = useState<Map<File, string>>(() => new Map())
  const sweepRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  const urls = files.map((file) => {
    let url = cache.get(file)
    if (!url) {
      url = URL.createObjectURL(file)
      cache.set(file, url)
    }
    return url
  })

  // Thu hồi URL của những file vừa bị bỏ khỏi danh sách.
  useEffect(() => {
    for (const [file, url] of cache) {
      if (!files.includes(file)) {
        URL.revokeObjectURL(url)
        cache.delete(file)
      }
    }
  }, [cache, files])

  // Dọn nốt khi rời trang. Hoãn sang macrotask vì StrictMode tháo rồi gắn lại
  // effect ngay trong cùng nhịp mà không render lại: thu hồi thẳng trong cleanup
  // sẽ giết luôn những URL vẫn đang nằm trên màn hình. Gắn lại thì huỷ lệnh dọn.
  useEffect(() => {
    clearTimeout(sweepRef.current)
    return () => {
      sweepRef.current = setTimeout(() => {
        for (const url of cache.values()) URL.revokeObjectURL(url)
        cache.clear()
      }, 0)
    }
  }, [cache])

  return urls
}
