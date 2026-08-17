import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack,
} from '@mui/material'
import { syncFromSePay } from '../../services/PaymentServices/PaymentServices'
import { getApiErrorMessage } from '../../utils/apiError'
import { BRAND } from '../../config/brand'
import { invalidateAfterPayment } from './paymentCache'

interface SyncSePayDialogProps {
  open: boolean
  onClose: () => void
}

/** Đồng bộ là thao tác có tác dụng phụ thật: giao dịch kéo về có thể khớp đơn và
 *  đánh dấu đơn đã thanh toán. Nên hỏi trước thay vì bấm phát chạy luôn. */
export default function SyncSePayDialog({ open, onClose }: SyncSePayDialogProps) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: syncFromSePay,
    onSuccess: (res) => {
      toast.success(
        `${res.message}: lấy về ${res.fetched}, khớp đơn ${res.matched}, chưa gán ${res.unmatched}, ` +
          `bỏ qua ${res.ignored}, trùng ${res.duplicate}`,
      )
      invalidateAfterPayment(queryClient)
      onClose()
    },
  })

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Đồng bộ giao dịch từ SePay?</DialogTitle>

      <DialogContent>
        <DialogContentText sx={{ mb: 2 }}>
          Kéo lại các giao dịch gần đây từ SePay — dùng khi nghi ngờ webhook bị rớt.
        </DialogContentText>

        <Stack spacing={2}>
          <Alert severity="info">
            Chạy lại vô hại: giao dịch đã ghi nhận sẽ bị bỏ qua. Giao dịch mới khớp được đơn sẽ đánh dấu đơn đó đã
            thanh toán.
          </Alert>

          {/* Lỗi ở đây thường là sai cấu hình phía server (thiếu SEPAY_API_TOKEN)
              — hỏng vĩnh viễn cho tới khi ai đó sửa env, nên giữ nguyên trong
              dialog thay vì để toast tự tắt sau vài giây. */}
          {mutation.isError && (
            <Alert severity="error">{getApiErrorMessage(mutation.error, 'Đồng bộ từ SePay thất bại.')}</Alert>
          )}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} sx={{ textTransform: 'none', color: BRAND.slate }}>
          Đóng
        </Button>
        <Button
          variant="contained"
          disabled={mutation.isPending}
          onClick={() => mutation.mutate()}
          sx={{
            bgcolor: BRAND.teal,
            textTransform: 'none',
            fontWeight: 600,
            '&:hover': { bgcolor: BRAND.tealHover },
          }}
        >
          {mutation.isPending ? 'Đang đồng bộ...' : 'Đồng bộ'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
