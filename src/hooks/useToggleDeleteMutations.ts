import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { getApiErrorMessage } from '../utils/apiError'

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

  const statusMutation = useMutation({
    mutationFn: toggleFn,
    // Trả về promise của invalidate: isPending phải giữ tới khi refetch xong, nếu
    // không mục menu mở lại trong lúc dòng còn hiện trạng thái cũ, bấm phát nữa là
    // toggle ngược lại (API toggle không idempotent).
    onSuccess: (res) => {
      toast.success(res.message)
      return invalidate()
    },
    onError: (err) => toast.error(getApiErrorMessage(err, toggleErrorMessage)),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteFn,
    onSuccess: (res) => {
      toast.success(res.message)
      setConfirmDelete(false)
      return invalidate()
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, deleteErrorMessage))
      setConfirmDelete(false)
    },
  })

  return { statusMutation, deleteMutation, confirmDelete, setConfirmDelete }
}
