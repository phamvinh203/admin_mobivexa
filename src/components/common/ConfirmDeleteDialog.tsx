import type { ReactNode } from 'react'
import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material'

interface ConfirmDeleteDialogProps {
  open: boolean
  title: string
  description: ReactNode
  pending: boolean
  onConfirm: () => void
  onCancel: () => void
}

export default function ConfirmDeleteDialog({ open, title, description, pending, onConfirm, onCancel }: ConfirmDeleteDialogProps) {
  return (
    // Đang xoá thì không cho đóng: request không huỷ được, đóng dialog chỉ khiến
    // dòng biến mất sau đó mà người dùng tưởng mình đã kịp huỷ.
    <Dialog open={open} onClose={pending ? undefined : onCancel}>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <DialogContentText>{description}</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel} disabled={pending}>
          Huỷ
        </Button>
        <Button color="error" variant="contained" disabled={pending} onClick={onConfirm}>
          Xoá
        </Button>
      </DialogActions>
    </Dialog>
  )
}
