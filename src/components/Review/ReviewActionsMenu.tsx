import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { IconButton, ListItemIcon, ListItemText, Menu, MenuItem } from '@mui/material'
import { MoreVertOutlined, ReplyOutlined, DeleteOutlineRounded } from '@mui/icons-material'
import { deleteReview } from '../../services/ReviewServices/ReviewServices'
import type { AdminReview } from '../../services/ReviewServices/ReviewTypes'
import { getApiErrorMessage } from '../../utils/apiError'
import { BRAND } from '../../config/brand'
import ConfirmDeleteDialog from '../common/ConfirmDeleteDialog'

interface ReviewActionsMenuProps {
  review: AdminReview
  onReply: (review: AdminReview) => void
}

export default function ReviewActionsMenu({ review, onReply }: ReviewActionsMenuProps) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const queryClient = useQueryClient()

  const deleteMutation = useMutation({
    mutationFn: () => deleteReview(review.id),
    // Endpoint trả 204 rỗng nên lời thông báo do FE tự đặt, khác các entity khác
    // vốn trả kèm `message`.
    onSuccess: () => {
      toast.success('Đã xoá đánh giá')
      setConfirmDelete(false)
      queryClient.invalidateQueries({ queryKey: ['reviews'] })
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Xoá đánh giá thất bại.'))
      setConfirmDelete(false)
    },
  })

  const closeMenu = () => setAnchorEl(null)

  return (
    <>
      <IconButton size="small" onClick={(e) => setAnchorEl(e.currentTarget)}>
        <MoreVertOutlined fontSize="small" />
      </IconButton>

      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={closeMenu}>
        <MenuItem
          onClick={() => {
            closeMenu()
            onReply(review)
          }}
        >
          <ListItemIcon>
            <ReplyOutlined fontSize="small" />
          </ListItemIcon>
          <ListItemText>{review.replyContent ? 'Sửa phản hồi' : 'Phản hồi'}</ListItemText>
        </MenuItem>

        <MenuItem
          onClick={() => {
            closeMenu()
            setConfirmDelete(true)
          }}
          sx={{ color: BRAND.danger }}
        >
          <ListItemIcon>
            <DeleteOutlineRounded fontSize="small" sx={{ color: BRAND.danger }} />
          </ListItemIcon>
          <ListItemText>Xoá đánh giá</ListItemText>
        </MenuItem>
      </Menu>

      <ConfirmDeleteDialog
        open={confirmDelete}
        title="Xoá đánh giá?"
        description={
          <>
            Xoá đánh giá {review.rating} sao của <strong>{review.user.fullName}</strong> cho{' '}
            <strong>{review.product.name}</strong>? Ảnh đính kèm cũng bị xoá và không khôi phục được.
          </>
        }
        pending={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  )
}
