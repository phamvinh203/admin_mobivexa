import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useEntityMutation } from './useEntityMutation'

interface MutationResponse {
  message: string
}

interface UseToggleDeleteMutationsOptions {
  /** Một hoặc nhiều query key cần làm mới. Xoá sản phẩm chẳng hạn còn đổi cả `_count`
   *  của danh mục và thương hiệu, không chỉ danh sách sản phẩm. */
  queryKey: string | string[]
  toggleFn: () => Promise<MutationResponse>
  deleteFn: () => Promise<MutationResponse>
  toggleErrorMessage: string
  deleteErrorMessage: string
}

export function useToggleDeleteMutations({
  queryKey,
  toggleFn,
  deleteFn,
  toggleErrorMessage,
  deleteErrorMessage,
}: UseToggleDeleteMutationsOptions) {
  const [confirmDelete, setConfirmDelete] = useState(false)
  const queryClient = useQueryClient()

  const invalidate = () => {
    const keys = Array.isArray(queryKey) ? queryKey : [queryKey]
    return Promise.all(keys.map((key) => queryClient.invalidateQueries({ queryKey: [key] })))
  }

  // Trả về promise của invalidate: isPending phải giữ tới khi refetch xong, nếu không
  // mục menu mở lại trong lúc dòng còn hiện trạng thái cũ, bấm phát nữa là toggle
  // ngược lại (API toggle không idempotent).
  const statusMutation = useEntityMutation(toggleFn, toggleErrorMessage, invalidate)

  const deleteMutation = useEntityMutation(
    deleteFn,
    deleteErrorMessage,
    () => {
      // Đóng ngay tại đây chứ không đợi onSettled: onSettled chạy sau khi promise của
      // invalidate hoàn tất, để đó thì hộp thoại nán lại suốt lúc refetch.
      setConfirmDelete(false)
      return invalidate()
    },
    // Và vẫn phải đóng khi xoá hỏng.
    () => setConfirmDelete(false),
  )

  return { statusMutation, deleteMutation, confirmDelete, setConfirmDelete }
}
