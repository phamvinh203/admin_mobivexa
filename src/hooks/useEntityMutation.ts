import { useMutation } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { getApiErrorMessage } from '../utils/apiError'

/** Mọi endpoint admin đều trả `message` khi thành công và báo lỗi theo cùng một kiểu,
 *  nên phần duy nhất khác nhau giữa các mutation là việc phải làm sau khi thành công.
 *
 *  `onDone` nhận cả response lẫn tham số đã gọi, đủ để vừa cập nhật state cục bộ vừa
 *  bỏ cache. Giá trị nó trả về được chuyển tiếp ra `onSuccess`: trả về một promise
 *  (ví dụ `invalidateQueries`) thì `isPending` giữ tới khi refetch xong, thay vì tắt
 *  ngay lúc request trả về trong khi màn hình còn đang hiện dữ liệu cũ. */
// TArgs mặc định là void để mutationFn không nhận tham số vẫn gọi được `mutate()`
// — không có nó thì TS suy ra unknown và bắt phải truyền một đối số vô nghĩa.
export function useEntityMutation<TArgs = void, TData extends { message: string } = { message: string }>(
  mutationFn: (args: TArgs) => Promise<TData>,
  errorMessage: string,
  onDone?: (data: TData, args: TArgs) => unknown,
  /** Chạy sau mọi lần kết thúc, thành công hay thất bại. Dành cho việc dọn giao diện
   *  phải xảy ra kể cả khi request hỏng — điển hình là đóng hộp xác nhận xoá, vì để
   *  nó mở sau một lần xoá thất bại thì người dùng dễ bấm xoá lần nữa. */
  onSettled?: () => void,
) {
  return useMutation({
    mutationFn,
    onSuccess: (data, args) => {
      toast.success(data.message)
      return onDone?.(data, args)
    },
    onError: (err) => toast.error(getApiErrorMessage(err, errorMessage)),
    onSettled,
  })
}
