import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material'
import WarningAmberRounded from '@mui/icons-material/WarningAmberRounded'

const DEFAULT_TITLE = 'Bỏ thay đổi chưa lưu?'
const DEFAULT_MESSAGE =
  'Bạn có thay đổi chưa được lưu. Nếu rời đi bây giờ, những gì đang nhập sẽ bị mất.'

interface ConfirmDiscardDialogProps {
  open: boolean
  /** Chọn rời đi — dữ liệu nhập dở sẽ mất. */
  onDiscard: () => void
  /** Chọn ở lại — chỉ đóng hộp thoại, tiếp tục sửa. */
  onKeep: () => void
  title?: string
  message?: string
}

/** Hộp xác nhận chung cho mọi đường thoát khỏi form còn thay đổi chưa lưu:
 *  đóng dialog thêm/sửa (useConfirmDialogClose) hoặc điều hướng rời trang
 *  thêm/sửa (useUnsavedGuard). Nút gây mất dữ liệu dùng màu danger và nằm
 *  tách khỏi nút an toàn để không bấm nhầm. */
export default function ConfirmDiscardDialog({
  open,
  onDiscard,
  onKeep,
  title = DEFAULT_TITLE,
  message = DEFAULT_MESSAGE,
}: ConfirmDiscardDialogProps) {
  return (
    <Dialog open={open} onClose={onKeep} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <WarningAmberRounded sx={{ color: 'warning.main' }} />
        {title}
      </DialogTitle>
      <DialogContent>
        <DialogContentText>{message}</DialogContentText>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onKeep} sx={{ color: 'text.secondary' }}>
          Ở lại
        </Button>
        <Button
          onClick={onDiscard}
          color="error"
          variant="contained"
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          Bỏ thay đổi
        </Button>
      </DialogActions>
    </Dialog>
  )
}
