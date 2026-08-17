import { useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  TextField,
} from '@mui/material'
import { BRAND } from '../../config/brand'

interface CancelOrderDialogProps {
  open: boolean
  orderCode: string
  pending: boolean
  onConfirm: (reason: string) => void
  onCancel: () => void
}

/** Huỷ đơn là bước chuyển duy nhất bắt buộc có lý do (validator backend chặn nếu
 *  để trống), nên tách riêng khỏi menu thao tác thay vì bấm phát chạy luôn. */
export default function CancelOrderDialog({
  open,
  orderCode,
  pending,
  onConfirm,
  onCancel,
}: CancelOrderDialogProps) {
  const [reason, setReason] = useState('')

  const trimmed = reason.trim()

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!trimmed) return
    onConfirm(trimmed)
  }

  return (
    <Dialog
      open={open}
      onClose={onCancel}
      maxWidth="xs"
      fullWidth
      // Xoá trắng sau khi dialog đóng hẳn để lần mở sau không mang lý do của đơn
      // trước — dọn ở đây thay vì trong effect nên không có render thừa lúc mở.
      slotProps={{ transition: { onExited: () => setReason('') } }}
    >
      <DialogTitle>Huỷ đơn {orderCode}?</DialogTitle>

      <Box component="form" onSubmit={handleSubmit}>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            Đơn sẽ chuyển sang trạng thái <strong>Đã huỷ</strong> và không thể chuyển tiếp.
          </DialogContentText>

          <Alert severity="info" sx={{ mb: 2 }}>
            Toàn bộ số lượng trong đơn được cộng trả lại tồn kho.
          </Alert>

          <TextField
            autoFocus
            fullWidth
            multiline
            minRows={2}
            size="small"
            label="Lý do huỷ"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            helperText="Bắt buộc — lý do được lưu vào đơn và hiển thị cho khách."
          />
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onCancel} sx={{ textTransform: 'none', color: BRAND.slate }}>
            Đóng
          </Button>
          <Button
            type="submit"
            color="error"
            variant="contained"
            disabled={!trimmed || pending}
            sx={{ textTransform: 'none', fontWeight: 600 }}
          >
            {pending ? 'Đang huỷ...' : 'Huỷ đơn'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}
