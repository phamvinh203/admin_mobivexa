import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Dữ liệu admin thay đổi chậm và mọi mutation đều tự invalidate key liên
      // quan. Không đặt staleTime thì mỗi lần focus lại cửa sổ sẽ refetch, và
      // riêng form sửa sản phẩm sẽ bị reset đè lên nội dung đang nhập dở.
      staleTime: 5 * 60 * 1000,
    },
  },
})
