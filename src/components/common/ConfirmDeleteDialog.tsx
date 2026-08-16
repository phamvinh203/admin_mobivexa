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
    <Dialog open={open} onClose={onCancel}>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <DialogContentText>{description}</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel}>Huỷ</Button>
        <Button color="error" variant="contained" disabled={pending} onClick={onConfirm}>
          Xoá
        </Button>
      </DialogActions>
    </Dialog>
  )
}
