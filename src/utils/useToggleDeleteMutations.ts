import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { getApiErrorMessage } from './apiError'

interface MutationResponse {
  message: string
}

interface UseToggleDeleteMutationsOptions {
  queryKey: string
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

  const invalidate = () => queryClient.invalidateQueries({ queryKey: [queryKey] })

  const statusMutation = useMutation({
    mutationFn: toggleFn,
    onSuccess: (res) => {
      toast.success(res.message)
      invalidate()
    },
    onError: (err) => toast.error(getApiErrorMessage(err, toggleErrorMessage)),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteFn,
    onSuccess: (res) => {
      toast.success(res.message)
      setConfirmDelete(false)
      invalidate()
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, deleteErrorMessage))
      setConfirmDelete(false)
    },
  })

  return { statusMutation, deleteMutation, confirmDelete, setConfirmDelete }
}
